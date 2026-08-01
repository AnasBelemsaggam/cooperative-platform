<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;
use Throwable;

final class CooperativeRequestRepository
{
    /** @param array<string, mixed> $data */
    public function create(array $data, ?int $userId = null): array
    {
        $database = Database::connection();
        $database->beginTransaction();

        try {
            $cooperativeStatement = $database->prepare(
                'INSERT INTO cooperatives
                    (category_id, province_id, name, legal_status, address, members_count, women_rate, description)
                 OUTPUT INSERTED.id
                 VALUES
                    (:category_id, :province_id, :name, :legal_status, :address, :members_count, :women_rate, :description)'
            );

            $cooperativeStatement->execute([
                'category_id' => $data['categoryId'] ?? null,
                'province_id' => $data['provinceId'] ?? null,
                'name' => $data['cooperativeName'],
                'legal_status' => 'request_submitted',
                'address' => $data['address'] ?? null,
                'members_count' => $data['membersCount'] ?? null,
                'women_rate' => $data['womenRate'] ?? null,
                'description' => $data['activityDescription'] ?? null,
            ]);

            $cooperativeId = (int) $cooperativeStatement->fetchColumn();
            $reference = $this->makeReference($cooperativeId);

            $requestStatement = $database->prepare(
                'INSERT INTO cooperative_requests
                    (cooperative_id, user_id, request_type, status, payload, submitted_at)
                 OUTPUT INSERTED.id
                 VALUES
                    (:cooperative_id, :user_id, :request_type, :status, :payload, SYSUTCDATETIME())'
            );

            $requestStatement->execute([
                'cooperative_id' => $cooperativeId,
                'user_id' => $userId,
                'request_type' => 'creation',
                'status' => 'submitted',
                'payload' => json_encode(['reference' => $reference, ...$data], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            ]);

            $requestId = (int) $requestStatement->fetchColumn();
            $database->commit();

            return [
                'id' => $requestId,
                'cooperativeId' => $cooperativeId,
                'reference' => $reference,
                'status' => 'submitted',
                'message' => 'Votre demande de création a été enregistrée.',
            ];
        } catch (Throwable $exception) {
            $database->rollBack();
            throw $exception;
        }
    }

    /** @return array<int, array<string, mixed>> */
    public function latest(int $limit = 10): array
    {
        $limit = max(1, min($limit, 50));
        $statement = Database::connection()->query(
            "SELECT TOP ({$limit})
                cr.id,
                cr.status,
                cr.request_type AS requestType,
                cr.payload,
                cr.submitted_at AS submittedAt,
                c.id AS cooperativeId,
                c.name AS cooperativeName,
                c.address,
                c.members_count AS membersCount,
                c.women_rate AS womenRate,
                c.description
             FROM cooperative_requests cr
             INNER JOIN cooperatives c ON c.id = cr.cooperative_id
             ORDER BY cr.created_at DESC"
        );

        return array_map([$this, 'mapRequest'], $statement->fetchAll());
    }

    /** @return array<int, array<string, mixed>> */
    public function forUser(int $userId, string $email, int $limit = 25): array
    {
        $limit = max(1, min($limit, 50));
        $statement = Database::connection()->prepare(
            "SELECT TOP ({$limit})
                cr.id,
                cr.status,
                cr.request_type AS requestType,
                cr.payload,
                cr.submitted_at AS submittedAt,
                c.id AS cooperativeId,
                c.name AS cooperativeName,
                c.address,
                c.members_count AS membersCount,
                c.women_rate AS womenRate,
                c.description
             FROM cooperative_requests cr
             INNER JOIN cooperatives c ON c.id = cr.cooperative_id
             WHERE cr.user_id = :user_id
                OR LOWER(JSON_VALUE(cr.payload, '$.email')) = :email
             ORDER BY cr.created_at DESC"
        );
        $statement->execute(['user_id' => $userId, 'email' => strtolower($email)]);

        return array_map([$this, 'mapRequest'], $statement->fetchAll());
    }

    /** @return array<int, array<string, mixed>> */
    public function exportRows(int $limit = 1000): array
    {
        $limit = max(1, min($limit, 5000));
        $statement = Database::connection()->query(
            "SELECT TOP ({$limit})
                cr.id,
                cr.status,
                cr.request_type AS requestType,
                cr.payload,
                cr.submitted_at AS submittedAt,
                cr.reviewed_at AS reviewedAt,
                cr.created_at AS createdAt,
                cr.updated_at AS updatedAt,
                c.id AS cooperativeId,
                c.name AS cooperativeName,
                c.address,
                c.members_count AS membersCount,
                c.women_rate AS womenRate,
                c.description
             FROM cooperative_requests cr
             INNER JOIN cooperatives c ON c.id = cr.cooperative_id
             ORDER BY cr.submitted_at DESC, cr.created_at DESC, cr.id DESC"
        );

        return array_map([$this, 'mapRequest'], $statement->fetchAll());
    }

    public function find(int $id): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT
                cr.id,
                cr.status,
                cr.request_type AS requestType,
                cr.payload,
                cr.submitted_at AS submittedAt,
                cr.reviewed_at AS reviewedAt,
                cr.created_at AS createdAt,
                cr.updated_at AS updatedAt,
                c.id AS cooperativeId,
                c.name AS cooperativeName,
                c.address,
                c.members_count AS membersCount,
                c.women_rate AS womenRate,
                c.description
             FROM cooperative_requests cr
             INNER JOIN cooperatives c ON c.id = cr.cooperative_id
             WHERE cr.id = :id'
        );
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row ? $this->mapRequest($row) : null;
    }

    /** @param array<string, mixed> $data */
    public function updateDetails(int $id, array $data): ?array
    {
        $current = $this->find($id);
        if ($current === null) {
            return null;
        }

        $database = Database::connection();
        $database->beginTransaction();

        try {
            $cooperativeStatement = $database->prepare(
                'UPDATE cooperatives
                 SET name = :name,
                     address = :address,
                     members_count = :members_count,
                     women_rate = :women_rate,
                     description = :description,
                     updated_at = SYSUTCDATETIME()
                 WHERE id = :id'
            );
            $cooperativeStatement->execute([
                'name' => $data['cooperativeName'],
                'address' => $data['address'] ?? null,
                'members_count' => $data['membersCount'] ?? null,
                'women_rate' => $data['womenRate'] ?? null,
                'description' => $data['activityDescription'] ?? null,
                'id' => $current['cooperativeId'],
            ]);

            $oldPayload = is_array($current['payload'] ?? null) ? $current['payload'] : [];
            $payload = [
                ...$oldPayload,
                ...$data,
                'reference' => $oldPayload['reference'] ?? $this->makeReference((int) $current['cooperativeId']),
            ];

            $requestStatement = $database->prepare(
                'UPDATE cooperative_requests
                 SET payload = :payload, updated_at = SYSUTCDATETIME()
                 WHERE id = :id'
            );
            $requestStatement->execute([
                'payload' => json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                'id' => $id,
            ]);

            $database->commit();
            return $this->find($id);
        } catch (Throwable $exception) {
            $database->rollBack();
            throw $exception;
        }
    }

    public function updateStatus(int $id, string $status): ?array
    {
        $statement = Database::connection()->prepare(
            'UPDATE cooperative_requests
             SET status = :status, reviewed_at = SYSUTCDATETIME(), updated_at = SYSUTCDATETIME()
             WHERE id = :id'
        );
        $statement->execute(['id' => $id, 'status' => $status]);

        return $this->find($id);
    }

    public function belongsToUser(int $id, int $userId, string $email): bool
    {
        $statement = Database::connection()->prepare(
            "SELECT COUNT(*)
             FROM cooperative_requests
             WHERE id = :id
                AND (
                    user_id = :user_id
                    OR LOWER(JSON_VALUE(payload, '$.email')) = :email
                )"
        );
        $statement->execute([
            'id' => $id,
            'user_id' => $userId,
            'email' => strtolower($email),
        ]);

        return (int) $statement->fetchColumn() > 0;
    }

    public function delete(int $id): bool
    {
        $current = $this->find($id);
        if ($current === null) {
            return false;
        }

        $database = Database::connection();
        $database->beginTransaction();

        try {
            $database->prepare('DELETE FROM request_documents WHERE request_id = :id')->execute(['id' => $id]);
            $database->prepare('DELETE FROM request_activity_logs WHERE request_id = :id')->execute(['id' => $id]);
            $database->prepare('DELETE FROM cooperative_requests WHERE id = :id')->execute(['id' => $id]);

            $otherRequests = $database->prepare('SELECT COUNT(*) FROM cooperative_requests WHERE cooperative_id = :cooperative_id');
            $otherRequests->execute(['cooperative_id' => $current['cooperativeId']]);

            if ((int) $otherRequests->fetchColumn() === 0) {
                $database->prepare('DELETE FROM cooperatives WHERE id = :id')->execute(['id' => $current['cooperativeId']]);
            }

            $database->commit();
            return true;
        } catch (Throwable $exception) {
            $database->rollBack();
            throw $exception;
        }
    }

    /** @param array<string, mixed> $row */
    private function mapRequest(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'cooperativeId' => (int) $row['cooperativeId'],
            'cooperativeName' => (string) $row['cooperativeName'],
            'requestType' => (string) $row['requestType'],
            'status' => (string) $row['status'],
            'submittedAt' => $row['submittedAt'] ? (string) $row['submittedAt'] : null,
            'address' => $row['address'] ? (string) $row['address'] : null,
            'membersCount' => $row['membersCount'] !== null ? (int) $row['membersCount'] : null,
            'womenRate' => $row['womenRate'] !== null ? (float) $row['womenRate'] : null,
            'description' => $row['description'] ? (string) $row['description'] : null,
            'payload' => isset($row['payload']) && $row['payload'] ? json_decode((string) $row['payload'], true) : null,
            'reviewedAt' => isset($row['reviewedAt']) && $row['reviewedAt'] ? (string) $row['reviewedAt'] : null,
            'createdAt' => isset($row['createdAt']) && $row['createdAt'] ? (string) $row['createdAt'] : null,
            'updatedAt' => isset($row['updatedAt']) && $row['updatedAt'] ? (string) $row['updatedAt'] : null,
        ];
    }

    private function makeReference(int $cooperativeId): string
    {
        return 'COOP-' . date('Ymd') . '-' . str_pad((string) $cooperativeId, 4, '0', STR_PAD_LEFT);
    }
}
