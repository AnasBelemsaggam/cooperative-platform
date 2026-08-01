<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;

final class RequestActivityLogRepository
{
    /** @param array<string, mixed> $data */
    public function create(array $data): void
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO request_activity_logs
                (request_id, user_id, action, field, old_value, new_value, note)
             VALUES
                (:request_id, :user_id, :action, :field, :old_value, :new_value, :note)'
        );

        $statement->execute([
            'request_id' => $data['requestId'],
            'user_id' => $data['userId'] ?? null,
            'action' => $data['action'],
            'field' => $data['field'] ?? null,
            'old_value' => $data['oldValue'] ?? null,
            'new_value' => $data['newValue'] ?? null,
            'note' => trim((string) ($data['note'] ?? '')) ?: null,
        ]);
    }

    /** @return array<int, array<string, mixed>> */
    public function forRequest(int $requestId): array
    {
        $statement = Database::connection()->prepare(
            'SELECT TOP (50)
                ral.id,
                ral.request_id AS requestId,
                ral.user_id AS userId,
                u.full_name AS actorName,
                r.name AS actorRole,
                ral.action,
                ral.field,
                ral.old_value AS oldValue,
                ral.new_value AS newValue,
                ral.note,
                ral.created_at AS createdAt
             FROM request_activity_logs ral
             LEFT JOIN users u ON u.id = ral.user_id
             LEFT JOIN roles r ON r.id = u.role_id
             WHERE ral.request_id = :request_id
             ORDER BY ral.created_at DESC, ral.id DESC'
        );
        $statement->execute(['request_id' => $requestId]);

        return array_map([$this, 'mapLog'], $statement->fetchAll());
    }

    /** @return array<int, array<string, mixed>> */
    public function latestForAdmin(int $userId, int $limit = 12): array
    {
        $limit = max(1, min($limit, 30));
        $statement = Database::connection()->prepare(
            "SELECT TOP ({$limit})
                ral.id,
                ral.request_id AS requestId,
                ral.user_id AS userId,
                u.full_name AS actorName,
                r.name AS actorRole,
                ral.action,
                ral.field,
                ral.old_value AS oldValue,
                ral.new_value AS newValue,
                ral.note,
                ral.created_at AS createdAt,
                c.name AS cooperativeName,
                CASE WHEN nr.id IS NULL THEN CAST(0 AS int) ELSE CAST(1 AS int) END AS isRead,
                nr.read_at AS readAt
             FROM request_activity_logs ral
             INNER JOIN cooperative_requests cr ON cr.id = ral.request_id
             INNER JOIN cooperatives c ON c.id = cr.cooperative_id
             LEFT JOIN users u ON u.id = ral.user_id
             LEFT JOIN roles r ON r.id = u.role_id
             LEFT JOIN notification_reads nr ON nr.activity_log_id = ral.id AND nr.user_id = :user_id
             ORDER BY ral.created_at DESC, ral.id DESC"
        );
        $statement->execute(['user_id' => $userId]);

        return array_map([$this, 'mapLog'], $statement->fetchAll());
    }

    /** @return array<int, array<string, mixed>> */
    public function latestForCooperative(int $userId, string $email, int $limit = 20): array
    {
        $limit = max(1, min($limit, 30));
        $statement = Database::connection()->prepare(
            "SELECT TOP ({$limit})
                ral.id,
                ral.request_id AS requestId,
                ral.user_id AS userId,
                u.full_name AS actorName,
                actor_role.name AS actorRole,
                ral.action,
                ral.field,
                ral.old_value AS oldValue,
                ral.new_value AS newValue,
                ral.note,
                ral.created_at AS createdAt,
                c.name AS cooperativeName,
                CASE WHEN nr.id IS NULL THEN CAST(0 AS int) ELSE CAST(1 AS int) END AS isRead,
                nr.read_at AS readAt
             FROM request_activity_logs ral
             INNER JOIN cooperative_requests cr ON cr.id = ral.request_id
             INNER JOIN cooperatives c ON c.id = cr.cooperative_id
             LEFT JOIN users u ON u.id = ral.user_id
             LEFT JOIN roles actor_role ON actor_role.id = u.role_id
             LEFT JOIN notification_reads nr ON nr.activity_log_id = ral.id AND nr.user_id = :read_user_id
             WHERE
                (cr.user_id = :owner_user_id OR (cr.user_id IS NULL AND LOWER(JSON_VALUE(cr.payload, '$.email')) = LOWER(:owner_email)))
                AND actor_role.name = 'admin'
                AND (
                    ral.action = 'status_changed'
                    OR (
                        ral.action = 'document_status_changed'
                        AND (ral.new_value IN ('missing', 'needs_correction') OR ral.note IS NOT NULL)
                    )
                )
             ORDER BY ral.created_at DESC, ral.id DESC"
        );
        $statement->execute([
            'read_user_id' => $userId,
            'owner_user_id' => $userId,
            'owner_email' => $email,
        ]);

        return array_map([$this, 'mapLog'], $statement->fetchAll());
    }

    public function cooperativeNotificationExists(int $activityLogId, int $userId, string $email): bool
    {
        $statement = Database::connection()->prepare(
            "SELECT TOP (1) ral.id
             FROM request_activity_logs ral
             INNER JOIN cooperative_requests cr ON cr.id = ral.request_id
             LEFT JOIN users u ON u.id = ral.user_id
             LEFT JOIN roles actor_role ON actor_role.id = u.role_id
             WHERE
                ral.id = :activity_log_id
                AND (cr.user_id = :owner_user_id OR (cr.user_id IS NULL AND LOWER(JSON_VALUE(cr.payload, '$.email')) = LOWER(:owner_email)))
                AND actor_role.name = 'admin'
                AND (
                    ral.action = 'status_changed'
                    OR (
                        ral.action = 'document_status_changed'
                        AND (ral.new_value IN ('missing', 'needs_correction') OR ral.note IS NOT NULL)
                    )
                )"
        );
        $statement->execute([
            'activity_log_id' => $activityLogId,
            'owner_user_id' => $userId,
            'owner_email' => $email,
        ]);

        return $statement->fetch() !== false;
    }

    public function markRead(int $activityLogId, int $userId): void
    {
        $statement = Database::connection()->prepare(
            'IF NOT EXISTS (SELECT 1 FROM notification_reads WHERE activity_log_id = :activity_log_id_check AND user_id = :user_id_check)
             BEGIN
                INSERT INTO notification_reads (activity_log_id, user_id) VALUES (:activity_log_id_insert, :user_id_insert)
             END'
        );
        $statement->execute([
            'activity_log_id_check' => $activityLogId,
            'user_id_check' => $userId,
            'activity_log_id_insert' => $activityLogId,
            'user_id_insert' => $userId,
        ]);
    }

    public function markAllRead(int $userId): void
    {
        $statement = Database::connection()->prepare(
            'INSERT INTO notification_reads (activity_log_id, user_id)
             SELECT ral.id, :user_id_insert
             FROM request_activity_logs ral
             WHERE NOT EXISTS (
                SELECT 1 FROM notification_reads nr WHERE nr.activity_log_id = ral.id AND nr.user_id = :user_id_check
             )'
        );
        $statement->execute([
            'user_id_insert' => $userId,
            'user_id_check' => $userId,
        ]);
    }

    public function markAllReadForCooperative(int $userId, string $email): void
    {
        $statement = Database::connection()->prepare(
            "INSERT INTO notification_reads (activity_log_id, user_id)
             SELECT ral.id, :insert_user_id
             FROM request_activity_logs ral
             INNER JOIN cooperative_requests cr ON cr.id = ral.request_id
             LEFT JOIN users u ON u.id = ral.user_id
             LEFT JOIN roles actor_role ON actor_role.id = u.role_id
             WHERE
                (cr.user_id = :owner_user_id OR (cr.user_id IS NULL AND LOWER(JSON_VALUE(cr.payload, '$.email')) = LOWER(:owner_email)))
                AND actor_role.name = 'admin'
                AND (
                    ral.action = 'status_changed'
                    OR (
                        ral.action = 'document_status_changed'
                        AND (ral.new_value IN ('missing', 'needs_correction') OR ral.note IS NOT NULL)
                    )
                )
                AND NOT EXISTS (
                    SELECT 1
                    FROM notification_reads nr
                    WHERE nr.activity_log_id = ral.id AND nr.user_id = :read_user_id
                )"
        );
        $statement->execute([
            'insert_user_id' => $userId,
            'owner_user_id' => $userId,
            'owner_email' => $email,
            'read_user_id' => $userId,
        ]);
    }

    /** @param array<string, mixed> $row */
    private function mapLog(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'requestId' => (int) $row['requestId'],
            'userId' => $row['userId'] !== null ? (int) $row['userId'] : null,
            'actorName' => $row['actorName'] ? (string) $row['actorName'] : 'Systeme',
            'actorRole' => $row['actorRole'] ? (string) $row['actorRole'] : null,
            'action' => (string) $row['action'],
            'field' => $row['field'] ? (string) $row['field'] : null,
            'oldValue' => $row['oldValue'] !== null ? (string) $row['oldValue'] : null,
            'newValue' => $row['newValue'] !== null ? (string) $row['newValue'] : null,
            'note' => $row['note'] ? (string) $row['note'] : null,
            'createdAt' => $row['createdAt'] ? (string) $row['createdAt'] : null,
            'cooperativeName' => isset($row['cooperativeName']) && $row['cooperativeName'] ? (string) $row['cooperativeName'] : null,
            'isRead' => isset($row['isRead']) ? (bool) $row['isRead'] : false,
            'readAt' => isset($row['readAt']) && $row['readAt'] ? (string) $row['readAt'] : null,
        ];
    }
}
