<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use Throwable;

final class ExhibitionRepository
{
    /** @return array<int, array<string, mixed>> */
    public function all(): array
    {
        try {
            $statement = Database::connection()->query(
                'SELECT id, slug, title, location, region, period, category, summary, audience, status,
                        stand_applications_close_at AS standApplicationsCloseAt,
                        CAST(is_featured AS int) AS featured
                 FROM exhibitions
                 ORDER BY is_featured DESC, id ASC'
            );

            return array_map([$this, 'mapExhibition'], $statement->fetchAll());
        } catch (Throwable) {
            return $this->fallbackExhibitions();
        }
    }

    public function findFeatured(): ?array
    {
        foreach ($this->all() as $exhibition) {
            if ($exhibition['featured'] === true) {
                return $exhibition;
            }
        }

        return null;
    }

    public function findIdBySlug(string $slug): ?int
    {
        try {
            $statement = Database::connection()->prepare('SELECT id FROM exhibitions WHERE slug = :slug');
            $statement->execute(['slug' => $slug]);
            $id = $statement->fetchColumn();

            return $id === false ? null : (int) $id;
        } catch (Throwable) {
            foreach ($this->fallbackExhibitions() as $exhibition) {
                if ($exhibition['slug'] === $slug) {
                    return (int) $exhibition['id'];
                }
            }

            return null;
        }
    }

    /** @param array<string, mixed> $payload */
    public function createApplication(int $exhibitionId, string $reference, array $payload): void
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO exhibition_applications
                (exhibition_id, cooperative_name, contact_name, phone, email, products, message, reference, status)
             VALUES
                (:exhibition_id, :cooperative_name, :contact_name, :phone, :email, :products, :message, :reference, :status)'
        );

        $statement->execute([
            'exhibition_id' => $exhibitionId,
            'cooperative_name' => (string) $payload['cooperativeName'],
            'contact_name' => (string) $payload['contactName'],
            'phone' => (string) $payload['phone'],
            'email' => $payload['email'] ?? null,
            'products' => $payload['products'] ?? null,
            'message' => $payload['message'] ?? null,
            'reference' => $reference,
            'status' => 'received',
        ]);
    }

    /** @param array<string, mixed> $row */
    private function mapExhibition(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'slug' => (string) $row['slug'],
            'title' => (string) $row['title'],
            'location' => (string) $row['location'],
            'region' => (string) $row['region'],
            'period' => (string) $row['period'],
            'category' => (string) $row['category'],
            'summary' => (string) $row['summary'],
            'audience' => (string) ($row['audience'] ?? ''),
            'status' => (string) $row['status'],
            'standApplicationsCloseAt' => $row['standApplicationsCloseAt'] ? (string) $row['standApplicationsCloseAt'] : null,
            'featured' => (bool) $row['featured'],
        ];
    }

    /** @return array<int, array<string, mixed>> */
    private function fallbackExhibitions(): array
    {
        return [
            [
                'id' => 1,
                'slug' => 'marche-produits-terroir-ouarzazate-2026',
                'title' => 'Marché des produits du terroir',
                'location' => 'Ouarzazate',
                'region' => 'Drâa-Tafilalet',
                'period' => 'Automne 2026',
                'category' => 'Agriculture & terroir',
                'summary' => 'Une vitrine régionale pour le miel, les dattes, le safran, les huiles et les produits transformés.',
                'audience' => 'Acheteurs, hôtels, restaurants, distributeurs et visiteurs grand public.',
                'status' => 'open',
                'standApplicationsCloseAt' => '2026-09-15',
                'featured' => true,
            ],
            [
                'id' => 2,
                'slug' => 'rencontre-artisanes-marrakech-2026',
                'title' => 'Rencontre des artisanes',
                'location' => 'Marrakech',
                'region' => 'Marrakech-Safi',
                'period' => 'Programmation à venir',
                'category' => 'Artisanat',
                'summary' => 'Un événement dédié au textile, à la décoration, à la vannerie et aux savoir-faire féminins.',
                'audience' => 'Boutiques, concept stores, designers, touristes et partenaires institutionnels.',
                'status' => 'planned',
                'standApplicationsCloseAt' => null,
                'featured' => false,
            ],
            [
                'id' => 3,
                'slug' => 'forum-cooperatif-regional-agadir-2026',
                'title' => 'Forum coopératif régional',
                'location' => 'Agadir',
                'region' => 'Souss-Massa',
                'period' => 'Programmation à venir',
                'category' => 'Multi-secteurs',
                'summary' => 'Stands, rencontres B2B, ateliers de gestion et opportunités commerciales pour les coopératives.',
                'audience' => 'Coopératives, acheteurs professionnels, institutions, financeurs et médias locaux.',
                'status' => 'planned',
                'standApplicationsCloseAt' => null,
                'featured' => false,
            ],
        ];
    }
}
