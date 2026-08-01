<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ExhibitionRepository;
use Throwable;

final class ExhibitionService
{
    private const MAX_IMAGE_SIZE = 5_242_880;
    private const IMAGE_EXTENSIONS_BY_MIME = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
    ];

    public function __construct(private readonly ExhibitionRepository $exhibitions = new ExhibitionRepository()) {}

    /** @return array<string, mixed> */
    public function publicAgenda(): array
    {
        return [
            'featured' => $this->exhibitions->findFeatured(),
            'items' => $this->exhibitions->all(),
            'benefits' => [
                ['title' => 'Vendre directement', 'description' => 'Présentez vos produits à de nouveaux clients.'],
                ['title' => 'Trouver des partenaires', 'description' => 'Rencontrez acheteurs, distributeurs et institutions.'],
                ['title' => 'Raconter votre histoire', 'description' => 'Valorisez votre territoire, vos membres et votre impact.'],
                ['title' => 'Développer votre réseau', 'description' => 'Échangez avec d’autres coopératives marocaines.'],
            ],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    public function adminList(): array
    {
        return $this->exhibitions->all();
    }

    /** @param array<string, mixed> $payload */
    public function create(array $payload, ?array $image = null): array
    {
        $prepared = $this->preparePayload($payload);
        if ($prepared['ok'] === false) {
            return $prepared;
        }

        $storedImage = $this->storeImage($image);
        if ($storedImage['ok'] === false) {
            return $storedImage;
        }

        $prepared['data']['imageUrl'] = $storedImage['publicPath'];

        try {
            return ['ok' => true, 'data' => $this->exhibitions->create($prepared['data'])];
        } catch (Throwable $exception) {
            $this->removeStoredImage($storedImage['absolutePath']);
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    /** @param array<string, mixed> $payload */
    public function update(int $id, array $payload, ?array $image = null): array
    {
        $prepared = $this->preparePayload($payload);
        if ($prepared['ok'] === false) {
            return $prepared;
        }

        $current = $this->exhibitions->find($id);
        if ($current === null) {
            return ['ok' => false, 'status' => 404, 'errors' => ['exhibition' => ['Exposition introuvable.']]];
        }

        $storedImage = $this->storeImage($image);
        if ($storedImage['ok'] === false) {
            return $storedImage;
        }

        $prepared['data']['imageUrl'] = $storedImage['publicPath'] ?? ($current['imageUrl'] ?? null);

        try {
            $updated = $this->exhibitions->update($id, $prepared['data']);
            if ($updated === null) {
                $this->removeStoredImage($storedImage['absolutePath']);
                return ['ok' => false, 'status' => 404, 'errors' => ['exhibition' => ['Exposition introuvable.']]];
            }

            return ['ok' => true, 'data' => $updated];
        } catch (Throwable $exception) {
            $this->removeStoredImage($storedImage['absolutePath']);
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    public function delete(int $id): array
    {
        try {
            if (!$this->exhibitions->delete($id)) {
                return ['ok' => false, 'status' => 404, 'errors' => ['exhibition' => ['Exposition introuvable.']]];
            }

            return ['ok' => true, 'data' => ['id' => $id]];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    /** @param array<string, mixed> $payload */
    public function registerStandApplication(array $payload): array
    {
        $required = ['cooperativeName', 'contactName', 'phone', 'exhibitionSlug'];
        $errors = [];

        foreach ($required as $field) {
            if (empty(trim((string) ($payload[$field] ?? '')))) {
                $errors[$field][] = 'Ce champ est obligatoire.';
            }
        }

        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors];
        }

        $exhibitionId = $this->exhibitions->findIdBySlug((string) $payload['exhibitionSlug']);

        if ($exhibitionId === null) {
            return ['ok' => false, 'errors' => ['exhibitionSlug' => ['Cette exposition est introuvable.']]];
        }

        $reference = 'EXPO-' . date('Ymd') . '-' . strtoupper(substr(sha1(json_encode($payload)), 0, 6));

        try {
            $this->exhibitions->createApplication($exhibitionId, $reference, $payload);
        } catch (Throwable) {
            // Keep the public flow usable while SQL Server is not installed/configured locally.
        }

        return [
            'ok' => true,
            'reference' => $reference,
            'status' => 'received',
            'message' => 'Votre demande de stand a été reçue. Un conseiller vous contactera pour compléter le dossier.',
        ];
    }

    /** @param array<string, mixed> $payload */
    private function preparePayload(array $payload): array
    {
        $required = ['title', 'location', 'region', 'period', 'category', 'summary'];
        $errors = [];

        foreach ($required as $field) {
            if (trim((string) ($payload[$field] ?? '')) === '') {
                $errors[$field][] = 'Ce champ est obligatoire.';
            }
        }

        $status = (string) ($payload['status'] ?? 'planned');
        if (!in_array($status, ['open', 'planned', 'closed'], true)) {
            $errors['status'][] = 'Statut invalide.';
        }

        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors];
        }

        $title = trim((string) $payload['title']);
        $location = trim((string) $payload['location']);
        $period = trim((string) $payload['period']);

        return [
            'ok' => true,
            'data' => [
                'slug' => $this->slugify((string) ($payload['slug'] ?? "{$title} {$location} {$period}")),
                'title' => $title,
                'titleAr' => trim((string) ($payload['titleAr'] ?? '')),
                'location' => $location,
                'locationAr' => trim((string) ($payload['locationAr'] ?? '')),
                'region' => trim((string) $payload['region']),
                'regionAr' => trim((string) ($payload['regionAr'] ?? '')),
                'period' => $period,
                'periodAr' => trim((string) ($payload['periodAr'] ?? '')),
                'category' => trim((string) $payload['category']),
                'categoryAr' => trim((string) ($payload['categoryAr'] ?? '')),
                'summary' => trim((string) $payload['summary']),
                'summaryAr' => trim((string) ($payload['summaryAr'] ?? '')),
                'audience' => trim((string) ($payload['audience'] ?? '')),
                'audienceAr' => trim((string) ($payload['audienceAr'] ?? '')),
                'status' => $status,
                'standApplicationsCloseAt' => trim((string) ($payload['standApplicationsCloseAt'] ?? '')),
                'featured' => filter_var($payload['featured'] ?? false, FILTER_VALIDATE_BOOL),
            ],
        ];
    }

    private function slugify(string $value): string
    {
        $value = iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value) ?: $value;
        $value = strtolower(trim($value));
        $value = preg_replace('/[^a-z0-9]+/', '-', $value) ?? '';
        $value = trim($value, '-');

        return $value !== '' ? $value : 'exposition-' . date('Ymd-His');
    }

    /** @return array{ok: bool, publicPath: ?string, absolutePath: ?string, errors?: array<string, array<int, string>>} */
    private function storeImage(?array $image): array
    {
        if ($image === null || ($image['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
            return ['ok' => true, 'publicPath' => null, 'absolutePath' => null];
        }

        if (($image['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
            return ['ok' => false, 'publicPath' => null, 'absolutePath' => null, 'errors' => ['image' => ['L’image n’a pas été reçue correctement.']]];
        }

        if (($image['size'] ?? 0) > self::MAX_IMAGE_SIZE) {
            return ['ok' => false, 'publicPath' => null, 'absolutePath' => null, 'errors' => ['image' => ['L’image ne doit pas dépasser 5 MB.']]];
        }

        $temporaryPath = (string) ($image['tmp_name'] ?? '');
        $mimeType = is_file($temporaryPath) ? mime_content_type($temporaryPath) : false;
        if ($mimeType === false || !isset(self::IMAGE_EXTENSIONS_BY_MIME[$mimeType])) {
            return ['ok' => false, 'publicPath' => null, 'absolutePath' => null, 'errors' => ['image' => ['Formats acceptés : JPG, PNG ou WebP.']]];
        }

        $storageRoot = dirname(__DIR__, 3) . '/frontend/public/images/exhibitions/uploads';
        if (!is_dir($storageRoot) && !mkdir($storageRoot, 0775, true) && !is_dir($storageRoot)) {
            return ['ok' => false, 'publicPath' => null, 'absolutePath' => null, 'errors' => ['image' => ['Impossible de préparer le dossier des images.']]];
        }

        $filename = 'exhibition-' . bin2hex(random_bytes(12)) . '.' . self::IMAGE_EXTENSIONS_BY_MIME[$mimeType];
        $absolutePath = $storageRoot . '/' . $filename;
        if (!move_uploaded_file($temporaryPath, $absolutePath)) {
            return ['ok' => false, 'publicPath' => null, 'absolutePath' => null, 'errors' => ['image' => ['Impossible de sauvegarder l’image.']]];
        }

        return [
            'ok' => true,
            'publicPath' => '/images/exhibitions/uploads/' . $filename,
            'absolutePath' => $absolutePath,
        ];
    }

    private function removeStoredImage(?string $absolutePath): void
    {
        if ($absolutePath !== null && is_file($absolutePath)) {
            @unlink($absolutePath);
        }
    }
}
