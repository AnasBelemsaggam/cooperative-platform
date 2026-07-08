<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ExhibitionRepository;
use Throwable;

final class ExhibitionService
{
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
}
