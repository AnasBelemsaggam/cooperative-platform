<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use Throwable;

final class ResourceRepository
{
    /** @return array<int, array<string, string>> */
    public function all(): array
    {
        try {
            $statement = Database::connection()->query(
                'SELECT title, description, file_path AS [file], meta, category
                 FROM resources
                 ORDER BY sort_order ASC, id ASC'
            );

            return $statement->fetchAll();
        } catch (Throwable) {
            return $this->fallbackResources();
        }
    }

    /** @return array<int, array<string, string>> */
    private function fallbackResources(): array
    {
        return [
            [
                'title' => 'Procédure de création',
                'description' => 'Les six étapes officielles et les pièces du dossier juridique.',
                'file' => '/documents/procedure-creation-cooperative.pdf',
                'meta' => 'PDF · 4 pages',
                'category' => 'Création',
            ],
            [
                'title' => 'Demande d’approbation de la dénomination',
                'description' => 'Formulaire officiel avec trois propositions de nom et récépissé.',
                'file' => '/documents/demande-approbation-denomination.pdf',
                'meta' => 'PDF · 2 pages',
                'category' => 'Formulaire',
            ],
            [
                'title' => 'Statut type d’une coopérative',
                'description' => 'Modèle couvrant constitution, capital, membres et gouvernance.',
                'file' => '/documents/statut-type-cooperative.pdf',
                'meta' => 'PDF · 7 pages',
                'category' => 'Modèle',
            ],
            [
                'title' => 'Guide des documents des coopératives',
                'description' => 'Registres, assemblées, immatriculation et modèles de gestion.',
                'file' => '/documents/guide-documents-cooperatives.pdf',
                'meta' => 'PDF · 49 pages',
                'category' => 'Guide',
            ],
        ];
    }
}
