<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\OfficialDocumentRepository;
use Throwable;

final class OfficialDocumentService
{
    private const MAX_OFFICIAL_PDF_BYTES = 10 * 1024 * 1024;

    public function __construct(private readonly OfficialDocumentRepository $documents = new OfficialDocumentRepository()) {}

    /** @return array<int, array<string, mixed>> */
    public function library(): array
    {
        return $this->documents->all();
    }

    /** @param array<string, mixed> $payload */
    public function create(array $payload, ?array $file): array
    {
        $prepared = $this->preparePayload($payload, $file, true);
        if ($prepared['ok'] === false) {
            return $prepared;
        }

        try {
            return ['ok' => true, 'data' => $this->documents->create($prepared['data'])];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    /** @param array<string, mixed> $payload */
    public function update(int $id, array $payload, ?array $file = null): array
    {
        $prepared = $this->preparePayload($payload, $file, false);
        if ($prepared['ok'] === false) {
            return $prepared;
        }

        try {
            $updated = $this->documents->update($id, $prepared['data']);
            if ($updated === null) {
                return ['ok' => false, 'status' => 404, 'errors' => ['document' => ['Document introuvable.']]];
            }

            return ['ok' => true, 'data' => $updated];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    public function delete(int $id): array
    {
        try {
            if (!$this->documents->delete($id)) {
                return ['ok' => false, 'status' => 404, 'errors' => ['document' => ['Document introuvable.']]];
            }

            return ['ok' => true, 'data' => ['id' => $id]];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    /** @param array<string, mixed> $payload */
    private function preparePayload(array $payload, ?array $file, bool $fileRequired): array
    {
        $errors = [];
        foreach (['title', 'description', 'category'] as $field) {
            if (trim((string) ($payload[$field] ?? '')) === '') {
                $errors[$field][] = 'Ce champ est obligatoire.';
            }
        }

        $storedFile = null;
        if ($file !== null && (int) ($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE) {
            $upload = $this->storeOfficialDocument($file);
            if ($upload['ok'] === false) {
                $errors['file'][] = $upload['message'];
            } else {
                $storedFile = $upload;
            }
        } elseif ($fileRequired) {
            $errors['file'][] = 'Ajoutez un fichier PDF officiel.';
        }

        if ($errors !== []) {
            return ['ok' => false, 'errors' => $errors];
        }

        $data = [
            'title' => trim((string) $payload['title']),
            'description' => trim((string) $payload['description']),
            'category' => trim((string) $payload['category']),
            'meta' => trim((string) ($payload['meta'] ?? '')),
            'sortOrder' => (int) ($payload['sortOrder'] ?? 0),
        ];

        if ($storedFile !== null) {
            $data['file'] = $storedFile['path'];
            if ($data['meta'] === '') {
                $data['meta'] = 'PDF · ' . $storedFile['size'];
            }
        }

        return ['ok' => true, 'data' => $data];
    }

    /** @param array<string, mixed> $file */
    private function storeOfficialDocument(array $file): array
    {
        if ((int) ($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
            return ['ok' => false, 'message' => 'Le fichier n’a pas été reçu correctement.'];
        }

        $extension = strtolower(pathinfo((string) ($file['name'] ?? ''), PATHINFO_EXTENSION));
        if (!in_array($extension, ['pdf'], true)) {
            return ['ok' => false, 'message' => 'Seuls les fichiers PDF sont acceptés pour les documents officiels.'];
        }

        if ((int) ($file['size'] ?? 0) > self::MAX_OFFICIAL_PDF_BYTES) {
            return ['ok' => false, 'message' => 'Le fichier PDF ne doit pas dépasser 10 MB.'];
        }

        $root = dirname(__DIR__, 3);
        $targetDirectory = $root . DIRECTORY_SEPARATOR . 'frontend' . DIRECTORY_SEPARATOR . 'public' . DIRECTORY_SEPARATOR . 'documents' . DIRECTORY_SEPARATOR . 'uploads';
        if (!is_dir($targetDirectory)) {
            mkdir($targetDirectory, 0775, true);
        }

        $baseName = pathinfo((string) $file['name'], PATHINFO_FILENAME);
        $safeName = strtolower(trim((string) preg_replace('/[^a-zA-Z0-9]+/', '-', iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $baseName) ?: $baseName), '-'));
        $safeName = $safeName !== '' ? $safeName : 'document';
        $filename = $safeName . '-' . date('YmdHis') . '.' . $extension;
        $targetPath = $targetDirectory . DIRECTORY_SEPARATOR . $filename;

        if (!move_uploaded_file((string) $file['tmp_name'], $targetPath)) {
            return ['ok' => false, 'message' => 'Impossible d’enregistrer le fichier.'];
        }

        return [
            'ok' => true,
            'path' => '/documents/uploads/' . $filename,
            'size' => $this->formatBytes((int) ($file['size'] ?? 0)),
        ];
    }

    private function formatBytes(int $bytes): string
    {
        if ($bytes >= 1024 * 1024) {
            return round($bytes / (1024 * 1024), 1) . ' MB';
        }

        return max(1, (int) ceil($bytes / 1024)) . ' KB';
    }
}
