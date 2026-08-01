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
                'SELECT id, slug, title, title_ar AS titleAr,
                        location, location_ar AS locationAr,
                        region, region_ar AS regionAr,
                        period, period_ar AS periodAr,
                        category, category_ar AS categoryAr,
                        summary, summary_ar AS summaryAr,
                        audience, audience_ar AS audienceAr,
                        status,
                        stand_applications_close_at AS standApplicationsCloseAt,
                        image_url AS imageUrl,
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

    public function find(int $id): ?array
    {
        try {
            $statement = Database::connection()->prepare(
                'SELECT id, slug, title, title_ar AS titleAr,
                        location, location_ar AS locationAr,
                        region, region_ar AS regionAr,
                        period, period_ar AS periodAr,
                        category, category_ar AS categoryAr,
                        summary, summary_ar AS summaryAr,
                        audience, audience_ar AS audienceAr,
                        status,
                        stand_applications_close_at AS standApplicationsCloseAt,
                        image_url AS imageUrl,
                        CAST(is_featured AS int) AS featured
                 FROM exhibitions
                 WHERE id = :id'
            );
            $statement->execute(['id' => $id]);
            $row = $statement->fetch();

            return $row ? $this->mapExhibition($row) : null;
        } catch (Throwable) {
            foreach ($this->fallbackExhibitions() as $exhibition) {
                if ((int) $exhibition['id'] === $id) {
                    return $exhibition;
                }
            }

            return null;
        }
    }

    /** @param array<string, mixed> $payload */
    public function create(array $payload): array
    {
        $database = Database::connection();
        if ((bool) ($payload['featured'] ?? false)) {
            $database->exec('UPDATE exhibitions SET is_featured = 0');
        }

        $statement = $database->prepare(
            'INSERT INTO exhibitions
                (slug, title, title_ar, location, location_ar, region, region_ar, period, period_ar, category, category_ar, summary, summary_ar, audience, audience_ar, status, stand_applications_close_at, image_url, is_featured)
             OUTPUT INSERTED.id
             VALUES
                (:slug, :title, :title_ar, :location, :location_ar, :region, :region_ar, :period, :period_ar, :category, :category_ar, :summary, :summary_ar, :audience, :audience_ar, :status, :stand_applications_close_at, :image_url, :is_featured)'
        );
        $statement->execute([
            'slug' => $payload['slug'],
            'title' => $payload['title'],
            'title_ar' => $payload['titleAr'] ?: null,
            'location' => $payload['location'],
            'location_ar' => $payload['locationAr'] ?: null,
            'region' => $payload['region'],
            'region_ar' => $payload['regionAr'] ?: null,
            'period' => $payload['period'],
            'period_ar' => $payload['periodAr'] ?: null,
            'category' => $payload['category'],
            'category_ar' => $payload['categoryAr'] ?: null,
            'summary' => $payload['summary'],
            'summary_ar' => $payload['summaryAr'] ?: null,
            'audience' => $payload['audience'] ?? null,
            'audience_ar' => $payload['audienceAr'] ?: null,
            'status' => $payload['status'],
            'stand_applications_close_at' => $payload['standApplicationsCloseAt'] ?: null,
            'image_url' => $payload['imageUrl'] ?? null,
            'is_featured' => (bool) ($payload['featured'] ?? false) ? 1 : 0,
        ]);

        return $this->find((int) $statement->fetchColumn()) ?? [];
    }

    /** @param array<string, mixed> $payload */
    public function update(int $id, array $payload): ?array
    {
        $database = Database::connection();
        if ((bool) ($payload['featured'] ?? false)) {
            $database->prepare('UPDATE exhibitions SET is_featured = 0 WHERE id <> :id')->execute(['id' => $id]);
        }

        $statement = $database->prepare(
            'UPDATE exhibitions
             SET slug = :slug,
                 title = :title,
                 title_ar = :title_ar,
                 location = :location,
                 location_ar = :location_ar,
                 region = :region,
                 region_ar = :region_ar,
                 period = :period,
                 period_ar = :period_ar,
                 category = :category,
                 category_ar = :category_ar,
                 summary = :summary,
                 summary_ar = :summary_ar,
                 audience = :audience,
                 audience_ar = :audience_ar,
                 status = :status,
                 stand_applications_close_at = :stand_applications_close_at,
                 image_url = :image_url,
                 is_featured = :is_featured,
                 updated_at = SYSUTCDATETIME()
             WHERE id = :id'
        );
        $statement->execute([
            'id' => $id,
            'slug' => $payload['slug'],
            'title' => $payload['title'],
            'title_ar' => $payload['titleAr'] ?: null,
            'location' => $payload['location'],
            'location_ar' => $payload['locationAr'] ?: null,
            'region' => $payload['region'],
            'region_ar' => $payload['regionAr'] ?: null,
            'period' => $payload['period'],
            'period_ar' => $payload['periodAr'] ?: null,
            'category' => $payload['category'],
            'category_ar' => $payload['categoryAr'] ?: null,
            'summary' => $payload['summary'],
            'summary_ar' => $payload['summaryAr'] ?: null,
            'audience' => $payload['audience'] ?? null,
            'audience_ar' => $payload['audienceAr'] ?: null,
            'status' => $payload['status'],
            'stand_applications_close_at' => $payload['standApplicationsCloseAt'] ?: null,
            'image_url' => $payload['imageUrl'] ?? null,
            'is_featured' => (bool) ($payload['featured'] ?? false) ? 1 : 0,
        ]);

        return $statement->rowCount() > 0 ? $this->find($id) : null;
    }

    public function delete(int $id): bool
    {
        $database = Database::connection();
        $database->beginTransaction();

        try {
            $database->prepare('DELETE FROM exhibition_applications WHERE exhibition_id = :id')->execute(['id' => $id]);
            $statement = $database->prepare('DELETE FROM exhibitions WHERE id = :id');
            $statement->execute(['id' => $id]);
            $database->commit();

            return $statement->rowCount() > 0;
        } catch (Throwable $exception) {
            $database->rollBack();
            throw $exception;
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
            'titleAr' => !empty($row['titleAr']) ? (string) $row['titleAr'] : null,
            'location' => (string) $row['location'],
            'locationAr' => !empty($row['locationAr']) ? (string) $row['locationAr'] : null,
            'region' => (string) $row['region'],
            'regionAr' => !empty($row['regionAr']) ? (string) $row['regionAr'] : null,
            'period' => (string) $row['period'],
            'periodAr' => !empty($row['periodAr']) ? (string) $row['periodAr'] : null,
            'category' => (string) $row['category'],
            'categoryAr' => !empty($row['categoryAr']) ? (string) $row['categoryAr'] : null,
            'summary' => (string) $row['summary'],
            'summaryAr' => !empty($row['summaryAr']) ? (string) $row['summaryAr'] : null,
            'audience' => (string) ($row['audience'] ?? ''),
            'audienceAr' => !empty($row['audienceAr']) ? (string) $row['audienceAr'] : null,
            'status' => (string) $row['status'],
            'standApplicationsCloseAt' => $row['standApplicationsCloseAt'] ? (string) $row['standApplicationsCloseAt'] : null,
            'imageUrl' => !empty($row['imageUrl']) ? (string) $row['imageUrl'] : null,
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
                'titleAr' => 'معرض المنتجات المجالية',
                'location' => 'Ouarzazate',
                'locationAr' => 'ورزازات',
                'region' => 'Drâa-Tafilalet',
                'regionAr' => 'درعة تافيلالت',
                'period' => 'Automne 2026',
                'periodAr' => 'خريف 2026',
                'category' => 'Agriculture & terroir',
                'categoryAr' => 'الفلاحة والمنتجات المجالية',
                'summary' => 'Une vitrine régionale pour le miel, les dattes, le safran, les huiles et les produits transformés.',
                'summaryAr' => 'فضاء جهوي للعسل والتمور والزعفران والزيوت والمنتجات المحولة.',
                'audience' => 'Acheteurs, hôtels, restaurants, distributeurs et visiteurs grand public.',
                'audienceAr' => 'المشترون، الفنادق، المطاعم، الموزعون والزوار.',
                'status' => 'open',
                'standApplicationsCloseAt' => '2026-09-15',
                'imageUrl' => null,
                'featured' => true,
            ],
            [
                'id' => 2,
                'slug' => 'rencontre-artisanes-marrakech-2026',
                'title' => 'Rencontre des artisanes',
                'titleAr' => 'لقاء الصانعات التقليديات',
                'location' => 'Marrakech',
                'locationAr' => 'مراكش',
                'region' => 'Marrakech-Safi',
                'regionAr' => 'مراكش آسفي',
                'period' => 'Programmation à venir',
                'periodAr' => 'برمجة قادمة',
                'category' => 'Artisanat',
                'categoryAr' => 'الصناعة التقليدية',
                'summary' => 'Un événement dédié au textile, à la décoration, à la vannerie et aux savoir-faire féminins.',
                'summaryAr' => 'حدث مخصص للنسيج والديكور والخوص والمعارف النسائية.',
                'audience' => 'Boutiques, concept stores, designers, touristes et partenaires institutionnels.',
                'audienceAr' => 'المتاجر، المصممون، السياح والشركاء المؤسساتيون.',
                'status' => 'planned',
                'standApplicationsCloseAt' => null,
                'imageUrl' => null,
                'featured' => false,
            ],
            [
                'id' => 3,
                'slug' => 'forum-cooperatif-regional-agadir-2026',
                'title' => 'Forum coopératif régional',
                'titleAr' => 'المنتدى الجهوي للتعاونيات',
                'location' => 'Agadir',
                'locationAr' => 'أكادير',
                'region' => 'Souss-Massa',
                'regionAr' => 'سوس ماسة',
                'period' => 'Programmation à venir',
                'periodAr' => 'برمجة قادمة',
                'category' => 'Multi-secteurs',
                'categoryAr' => 'متعدد القطاعات',
                'summary' => 'Stands, rencontres B2B, ateliers de gestion et opportunités commerciales pour les coopératives.',
                'summaryAr' => 'أروقة ولقاءات مهنية وورشات تدبير وفرص تجارية للتعاونيات.',
                'audience' => 'Coopératives, acheteurs professionnels, institutions, financeurs et médias locaux.',
                'audienceAr' => 'التعاونيات، المشترون المهنيون، المؤسسات ووسائل الإعلام المحلية.',
                'status' => 'planned',
                'standApplicationsCloseAt' => null,
                'imageUrl' => null,
                'featured' => false,
            ],
        ];
    }
}
