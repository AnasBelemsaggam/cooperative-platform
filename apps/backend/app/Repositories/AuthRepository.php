<?php

declare(strict_types=1);

namespace App\Repositories;

use App\Core\Database;

final class AuthRepository
{
    public function findRoleId(string $role): ?int
    {
        $statement = Database::connection()->prepare('SELECT id FROM roles WHERE name = :name');
        $statement->execute(['name' => $role]);
        $id = $statement->fetchColumn();

        return $id === false ? null : (int) $id;
    }

    public function findUserByEmail(string $email): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.password_hash AS passwordHash, u.status, r.name AS role
             FROM users u
             INNER JOIN roles r ON r.id = u.role_id
             WHERE u.email = :email'
        );
        $statement->execute(['email' => $email]);
        $row = $statement->fetch();

        return $row ? $this->mapUser($row, true) : null;
    }

    public function findUserById(int $id): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.password_hash AS passwordHash, u.status, r.name AS role
             FROM users u
             INNER JOIN roles r ON r.id = u.role_id
             WHERE u.id = :id'
        );
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row ? $this->mapUser($row, true) : null;
    }

    public function findUserByToken(string $token): ?array
    {
        $statement = Database::connection()->prepare(
            'SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.password_hash AS passwordHash, u.status, r.name AS role
             FROM auth_tokens t
             INNER JOIN users u ON u.id = t.user_id
             INNER JOIN roles r ON r.id = u.role_id
             WHERE t.token_hash = :token_hash
               AND t.revoked_at IS NULL
               AND (t.expires_at IS NULL OR t.expires_at > SYSUTCDATETIME())'
        );
        $statement->execute(['token_hash' => hash('sha256', $token)]);
        $row = $statement->fetch();

        return $row ? $this->mapUser($row) : null;
    }

    public function createUser(string $fullName, string $email, ?string $phone, string $passwordHash, string $role): array
    {
        $roleId = $this->findRoleId($role);
        if ($roleId === null) {
            throw new \RuntimeException('Role introuvable.');
        }

        $statement = Database::connection()->prepare(
            'INSERT INTO users (role_id, full_name, email, phone, password_hash)
             OUTPUT INSERTED.id
             VALUES (:role_id, :full_name, :email, :phone, :password_hash)'
        );
        $statement->execute([
            'role_id' => $roleId,
            'full_name' => $fullName,
            'email' => $email,
            'phone' => $phone,
            'password_hash' => $passwordHash,
        ]);

        $id = (int) $statement->fetchColumn();

        return [
            'id' => $id,
            'fullName' => $fullName,
            'email' => $email,
            'phone' => $phone,
            'role' => $role,
            'status' => 'active',
        ];
    }

    public function updateUser(int $id, string $fullName, string $email, ?string $phone, ?string $passwordHash = null): array
    {
        if ($passwordHash !== null) {
            $statement = Database::connection()->prepare(
                'UPDATE users
                 SET full_name = :full_name,
                     email = :email,
                     phone = :phone,
                     password_hash = :password_hash,
                     updated_at = SYSUTCDATETIME()
                 WHERE id = :id'
            );
            $statement->execute([
                'id' => $id,
                'full_name' => $fullName,
                'email' => $email,
                'phone' => $phone,
                'password_hash' => $passwordHash,
            ]);
        } else {
            $statement = Database::connection()->prepare(
                'UPDATE users
                 SET full_name = :full_name,
                     email = :email,
                     phone = :phone,
                     updated_at = SYSUTCDATETIME()
                 WHERE id = :id'
            );
            $statement->execute([
                'id' => $id,
                'full_name' => $fullName,
                'email' => $email,
                'phone' => $phone,
            ]);
        }

        $user = $this->findUserById($id);
        if ($user === null) {
            throw new \RuntimeException('Utilisateur introuvable.');
        }

        unset($user['passwordHash']);
        return $user;
    }

    /** @return array<int, array<string, mixed>> */
    public function usersByRole(string $role): array
    {
        $statement = Database::connection()->prepare(
            'SELECT u.id, u.full_name AS fullName, u.email, u.phone, u.status, r.name AS role
             FROM users u
             INNER JOIN roles r ON r.id = u.role_id
             WHERE r.name = :role
             ORDER BY u.created_at DESC'
        );
        $statement->execute(['role' => $role]);

        return array_map(fn (array $row): array => $this->mapUser($row), $statement->fetchAll());
    }

    public function countByRole(string $role): int
    {
        $statement = Database::connection()->prepare(
            'SELECT COUNT(*)
             FROM users u
             INNER JOIN roles r ON r.id = u.role_id
             WHERE r.name = :role'
        );
        $statement->execute(['role' => $role]);

        return (int) $statement->fetchColumn();
    }

    public function deleteUserByRole(int $id, string $role): bool
    {
        $database = Database::connection();
        $database->beginTransaction();

        try {
            $roleId = $this->findRoleId($role);
            if ($roleId === null) {
                $database->rollBack();
                return false;
            }

            $exists = $database->prepare('SELECT COUNT(*) FROM users WHERE id = :id AND role_id = :role_id');
            $exists->execute(['id' => $id, 'role_id' => $roleId]);

            if ((int) $exists->fetchColumn() === 0) {
                $database->rollBack();
                return false;
            }

            $database->prepare('DELETE FROM auth_tokens WHERE user_id = :id')->execute(['id' => $id]);
            $database->prepare('UPDATE request_activity_logs SET user_id = NULL WHERE user_id = :id')->execute(['id' => $id]);
            $database->prepare('DELETE FROM users WHERE id = :id AND role_id = :role_id')->execute(['id' => $id, 'role_id' => $roleId]);

            $database->commit();
            return true;
        } catch (\Throwable $exception) {
            $database->rollBack();
            throw $exception;
        }
    }

    public function createToken(int $userId): string
    {
        $token = bin2hex(random_bytes(32));
        $statement = Database::connection()->prepare(
            'INSERT INTO auth_tokens (user_id, token_hash, expires_at)
             VALUES (:user_id, :token_hash, DATEADD(day, 7, SYSUTCDATETIME()))'
        );
        $statement->execute([
            'user_id' => $userId,
            'token_hash' => hash('sha256', $token),
        ]);

        return $token;
    }

    public function revokeToken(string $token): void
    {
        $statement = Database::connection()->prepare(
            'UPDATE auth_tokens SET revoked_at = SYSUTCDATETIME() WHERE token_hash = :token_hash'
        );
        $statement->execute(['token_hash' => hash('sha256', $token)]);
    }

    private function mapUser(array $row, bool $withPassword = false): array
    {
        $user = [
            'id' => (int) $row['id'],
            'fullName' => (string) $row['fullName'],
            'email' => (string) $row['email'],
            'phone' => $row['phone'] ? (string) $row['phone'] : null,
            'role' => (string) $row['role'],
            'status' => (string) $row['status'],
        ];

        if ($withPassword) {
            $user['passwordHash'] = (string) $row['passwordHash'];
        }

        return $user;
    }
}
