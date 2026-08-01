<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use Throwable;

final class OfficialDocumentRepository
{
    /** @return array<int, array<string, mixed>> */
    public function all(): array
    {
        try {
            $statement = Database::connection()->query(
                'SELECT id, title, description, file_path AS [file], meta, category, sort_order AS sortOrder
                 FROM official_documents
                 ORDER BY sort_order ASC, id ASC'
            );

            return array_map([$this, 'mapDocument'], $statement->fetchAll());
        } catch (Throwable) {
            return $this->fallbackDocuments();
        }
    }

    public function find(int $id): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT id, title, description, file_path AS [file], meta, category, sort_order AS sortOrder
             FROM official_documents
             WHERE id = :id'
        );
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row ? $this->mapDocument($row) : null;
    }

    /** @param array<string, mixed> $payload */
    public function create(array $payload): array
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO official_documents (title, description, file_path, meta, category, sort_order)
             OUTPUT INSERTED.id
             VALUES (:title, :description, :file_path, :meta, :category, :sort_order)'
        );
        $statement->execute([
            'title' => $payload['title'],
            'description' => $payload['description'],
            'file_path' => $payload['file'],
            'meta' => $payload['meta'],
            'category' => $payload['category'],
            'sort_order' => (int) ($payload['sortOrder'] ?? 0),
        ]);

        return $this->find((int) $statement->fetchColumn()) ?? [];
    }

    /** @param array<string, mixed> $payload */
    public function update(int $id, array $payload): ?array
    {
        $statement = Database::connection()->prepare(
            'UPDATE official_documents
             SET title = :title,
                 description = :description,
                 file_path = COALESCE(:file_path, file_path),
                 meta = :meta,
                 category = :category,
                 sort_order = :sort_order
             WHERE id = :id'
        );
        $statement->execute([
            'id' => $id,
            'title' => $payload['title'],
            'description' => $payload['description'],
            'file_path' => $payload['file'] ?? null,
            'meta' => $payload['meta'],
            'category' => $payload['category'],
            'sort_order' => (int) ($payload['sortOrder'] ?? 0),
        ]);

        return $statement->rowCount() > 0 ? $this->find($id) : null;
    }

    public function delete(int $id): bool
    {
        $statement = Database::connection()->prepare('DELETE FROM official_documents WHERE id = :id');
        $statement->execute(['id' => $id]);

        return $statement->rowCount() > 0;
    }

    /** @param array<string, mixed> $row */
    private function mapDocument(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'title' => (string) $row['title'],
            'description' => (string) $row['description'],
            'file' => (string) $row['file'],
            'meta' => (string) ($row['meta'] ?? ''),
            'category' => (string) ($row['category'] ?? ''),
            'sortOrder' => (int) ($row['sortOrder'] ?? 0),
        ];
    }

    /** @return array<int, array<string, mixed>> */
    private function fallbackDocuments(): array
    {
        return [
            [
                'id' => 1,
                'title' => 'Procédure de création',
                'description' => 'Les six étapes officielles et les pièces du dossier juridique.',
                'file' => '/documents/procedure-creation-cooperative.pdf',
                'meta' => 'PDF · 4 pages',
                'category' => 'Création',
                'sortOrder' => 1,
            ],
            [
                'id' => 2,
                'title' => 'Demande d’approbation de la dénomination',
                'description' => 'Formulaire officiel avec trois propositions de nom et récépissé.',
                'file' => '/documents/demande-approbation-denomination.pdf',
                'meta' => 'PDF · 2 pages',
                'category' => 'Formulaire',
                'sortOrder' => 2,
            ],
            [
                'id' => 3,
                'title' => 'Statut type d’une coopérative',
                'description' => 'Modèle couvrant constitution, capital, membres et gouvernance.',
                'file' => '/documents/statut-type-cooperative.pdf',
                'meta' => 'PDF · 7 pages',
                'category' => 'Modèle',
                'sortOrder' => 3,
            ],
            [
                'id' => 4,
                'title' => 'Guide des documents des coopératives',
                'description' => 'Registres, assemblées, immatriculation et modèles de gestion.',
                'file' => '/documents/guide-documents-cooperatives.pdf',
                'meta' => 'PDF · 49 pages',
                'category' => 'Guide',
                'sortOrder' => 4,
            ],
        ];
    }
}
