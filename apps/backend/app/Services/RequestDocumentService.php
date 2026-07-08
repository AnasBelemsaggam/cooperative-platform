<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\RequestDocumentRepository;
use Throwable;

final class RequestDocumentService
{
    private const ALLOWED_STATUSES = ['missing', 'received', 'valid', 'needs_correction'];
    private const ALLOWED_EXTENSIONS = ['pdf', 'jpg', 'jpeg', 'png'];
    private const MAX_FILE_SIZE = 5_242_880; // 5 MB

    public function __construct(private readonly RequestDocumentRepository $documents = new RequestDocumentRepository()) {}

    public function checklist(int $requestId): array
    {
        try {
            return ['ok' => true, 'data' => $this->withProgress($this->documents->allForRequest($requestId))];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    public function storedFile(int $requestId, string $documentType): ?array
    {
        if (!array_key_exists($documentType, RequestDocumentRepository::REQUIRED_DOCUMENTS)) {
            return null;
        }

        return $this->documents->findStoredFile($requestId, $documentType);
    }

    public function updateStatus(int $requestId, array $payload): array
    {
        $documentType = (string) ($payload['documentType'] ?? '');
        $status = (string) ($payload['status'] ?? '');

        if (!$this->isValidDocumentType($documentType)) {
            return ['ok' => false, 'errors' => ['documentType' => ['Document invalide.']]];
        }

        if (!in_array($status, self::ALLOWED_STATUSES, true)) {
            return ['ok' => false, 'errors' => ['status' => ['Statut de document invalide.']]];
        }

        try {
            $this->documents->updateStatus($requestId, $documentType, $status);
            return ['ok' => true, 'data' => $this->withProgress($this->documents->allForRequest($requestId))];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['database' => [$exception->getMessage()]]];
        }
    }

    public function upload(int $requestId, string $documentType, ?array $file): array
    {
        if (!$this->isValidDocumentType($documentType)) {
            return ['ok' => false, 'errors' => ['documentType' => ['Document invalide.']]];
        }

        $errors = $this->validateFile($file);
        if ($errors !== []) {
            return ['ok' => false, 'errors' => ['file' => $errors]];
        }

        try {
            $relativePath = $this->storeFile($requestId, $documentType, $file);
            $this->documents->saveUploadedFile($requestId, $documentType, $relativePath);
            return ['ok' => true, 'data' => $this->withProgress($this->documents->allForRequest($requestId))];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['file' => [$exception->getMessage()]]];
        }
    }

    private function isValidDocumentType(string $documentType): bool
    {
        return array_key_exists($documentType, RequestDocumentRepository::REQUIRED_DOCUMENTS);
    }

    private function validateFile(?array $file): array
    {
        if ($file === null || ($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
            return ['Veuillez choisir un fichier.'];
        }

        if (($file['error'] ?? UPLOAD_ERR_OK) !== UPLOAD_ERR_OK) {
            return ['Le fichier n’a pas été reçu correctement.'];
        }

        if (($file['size'] ?? 0) > self::MAX_FILE_SIZE) {
            return ['Le fichier ne doit pas dépasser 5 MB.'];
        }

        $extension = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
        if (!in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            return ['Formats acceptés : PDF, JPG, JPEG, PNG.'];
        }

        return [];
    }

    private function storeFile(int $requestId, string $documentType, array $file): string
    {
        $extension = strtolower(pathinfo((string) $file['name'], PATHINFO_EXTENSION));
        $storageRoot = dirname(__DIR__, 2) . '/storage/uploads/request-documents/' . $requestId;

        if (!is_dir($storageRoot) && !mkdir($storageRoot, 0775, true) && !is_dir($storageRoot)) {
            throw new \RuntimeException('Impossible de créer le dossier de stockage.');
        }

        $filename = $documentType . '-' . bin2hex(random_bytes(8)) . '.' . $extension;
        $absolutePath = $storageRoot . '/' . $filename;

        if (!move_uploaded_file((string) $file['tmp_name'], $absolutePath)) {
            throw new \RuntimeException('Impossible de sauvegarder le fichier.');
        }

        return 'storage/uploads/request-documents/' . $requestId . '/' . $filename;
    }

    private function withProgress(array $documents): array
    {
        $complete = count(array_filter($documents, static fn (array $document): bool => in_array($document['status'], ['received', 'valid'], true)));
        $total = count($documents);

        return [
            'items' => $documents,
            'progress' => $total > 0 ? (int) round(($complete / $total) * 100) : 0,
            'complete' => $complete,
            'total' => $total,
        ];
    }
}
