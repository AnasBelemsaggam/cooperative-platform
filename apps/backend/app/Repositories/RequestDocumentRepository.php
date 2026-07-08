<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;

final class RequestDocumentRepository
{
    public const REQUIRED_DOCUMENTS = [
        'denomination_request' => 'Demande d’approbation de la dénomination',
        'member_list' => 'Liste des membres fondateurs',
        'identity_copies' => 'Copies des pièces d’identité',
        'draft_statutes' => 'Projet de statuts',
        'capital_certificate' => 'Certificat bancaire du capital',
        'local_receipt' => 'Récépissé de dépôt local',
        'registry_request' => 'Demande d’immatriculation',
    ];

    public function allForRequest(int $requestId): array
    {
        $statement = Database::connection()->prepare(
            'SELECT id, document_type AS documentType, file_path AS filePath, status, uploaded_at AS uploadedAt
             FROM request_documents
             WHERE request_id = :request_id'
        );
        $statement->execute(['request_id' => $requestId]);

        $stored = [];
        foreach ($statement->fetchAll() as $row) {
            $code = (string) $row['documentType'];
            $stored[$code] = [
                'id' => (int) $row['id'],
                'code' => $code,
                'label' => self::REQUIRED_DOCUMENTS[$code] ?? $code,
                'filePath' => (string) $row['filePath'],
                'hasFile' => !str_starts_with((string) $row['filePath'], 'checklist://'),
                'downloadUrl' => !str_starts_with((string) $row['filePath'], 'checklist://') ? "/api/cooperative-requests/{$requestId}/documents/{$code}/download" : null,
                'status' => (string) $row['status'],
                'uploadedAt' => $row['uploadedAt'] ? (string) $row['uploadedAt'] : null,
            ];
        }

        $documents = [];
        foreach (self::REQUIRED_DOCUMENTS as $code => $label) {
            $documents[] = $stored[$code] ?? [
                'id' => null,
                'code' => $code,
                'label' => $label,
                'filePath' => null,
                'hasFile' => false,
                'downloadUrl' => null,
                'status' => 'missing',
                'uploadedAt' => null,
            ];
        }

        return $documents;
    }

    public function findStoredFile(int $requestId, string $documentType): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT document_type AS documentType, file_path AS filePath
             FROM request_documents
             WHERE request_id = :request_id AND document_type = :document_type'
        );
        $statement->execute(['request_id' => $requestId, 'document_type' => $documentType]);
        $row = $statement->fetch();

        if (!$row || str_starts_with((string) $row['filePath'], 'checklist://')) {
            return null;
        }

        return [
            'documentType' => (string) $row['documentType'],
            'filePath' => (string) $row['filePath'],
        ];
    }

    public function updateStatus(int $requestId, string $documentType, string $status): array
    {
        $this->upsert($requestId, $documentType, 'checklist://' . $documentType, $status);
        return $this->oneFromChecklist($requestId, $documentType);
    }

    public function saveUploadedFile(int $requestId, string $documentType, string $relativePath): array
    {
        $this->upsert($requestId, $documentType, $relativePath, 'received');
        return $this->oneFromChecklist($requestId, $documentType);
    }

    private function upsert(int $requestId, string $documentType, string $filePath, string $status): void
    {
        $statement = Database::connection()->prepare(
            'IF EXISTS (SELECT 1 FROM request_documents WHERE request_id = :request_id AND document_type = :document_type)
                UPDATE request_documents
                SET status = :status, file_path = :file_path, uploaded_at = SYSUTCDATETIME()
                WHERE request_id = :request_id_update AND document_type = :document_type_update
             ELSE
                INSERT INTO request_documents (request_id, document_type, file_path, status)
                VALUES (:request_id_insert, :document_type_insert, :file_path_insert, :status_insert)'
        );

        $statement->execute([
            'request_id' => $requestId,
            'document_type' => $documentType,
            'status' => $status,
            'file_path' => $filePath,
            'request_id_update' => $requestId,
            'document_type_update' => $documentType,
            'request_id_insert' => $requestId,
            'document_type_insert' => $documentType,
            'file_path_insert' => $filePath,
            'status_insert' => $status,
        ]);
    }

    private function oneFromChecklist(int $requestId, string $documentType): array
    {
        foreach ($this->allForRequest($requestId) as $document) {
            if ($document['code'] === $documentType) {
                return $document;
            }
        }

        throw new \RuntimeException('Document introuvable après mise à jour.');
    }
}
