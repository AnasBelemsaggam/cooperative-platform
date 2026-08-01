<?php

declare(strict_types=1);

namespace App\Services;

use App\Core\Request;
use App\Repositories\AuthRepository;
use Throwable;

final class AuthService
{
    public function __construct(private readonly AuthRepository $auth = new AuthRepository()) {}

    public function currentUser(Request $request): ?array
    {
        $token = $request->bearerToken();
        return $token ? $this->auth->findUserByToken($token) : null;
    }

    public function register(array $payload): array
    {
        $errors = $this->validateRegister($payload);
        if ($errors !== []) return ['ok' => false, 'errors' => $errors];

        try {
            if ($this->auth->findUserByEmail(strtolower((string) $payload['email'])) !== null) {
                return ['ok' => false, 'errors' => ['email' => ['Cet email est déjà utilisé.']]];
            }

            $user = $this->auth->createUser(
                trim((string) $payload['fullName']),
                strtolower(trim((string) $payload['email'])),
                trim((string) ($payload['phone'] ?? '')) ?: null,
                password_hash((string) $payload['password'], PASSWORD_DEFAULT),
                'cooperative',
            );

            $token = $this->auth->createToken((int) $user['id']);
            return ['ok' => true, 'data' => ['user' => $user, 'token' => $token]];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['auth' => ['Impossible de créer le compte pour le moment. Veuillez réessayer.']]];
        }
    }

    public function login(array $payload): array
    {
        $email = strtolower(trim((string) ($payload['email'] ?? '')));
        $password = (string) ($payload['password'] ?? '');
        $user = $this->auth->findUserByEmail($email);

        if ($user === null || !password_verify($password, (string) $user['passwordHash'])) {
            return ['ok' => false, 'errors' => ['credentials' => ['Email ou mot de passe incorrect.']]];
        }

        unset($user['passwordHash']);
        $token = $this->auth->createToken((int) $user['id']);

        return ['ok' => true, 'data' => ['user' => $user, 'token' => $token]];
    }

    public function logout(Request $request): void
    {
        $token = $request->bearerToken();
        if ($token) $this->auth->revokeToken($token);
    }

    public function updateProfile(Request $request, array $payload): array
    {
        $user = $this->currentUser($request);
        if ($user === null) {
            return ['ok' => false, 'status' => 401, 'errors' => ['auth' => ['Non authentifié.']]];
        }

        $errors = [];
        $fullName = trim((string) ($payload['fullName'] ?? ''));
        $email = strtolower(trim((string) ($payload['email'] ?? '')));
        $phone = trim((string) ($payload['phone'] ?? ''));
        $password = (string) ($payload['password'] ?? '');

        if ($fullName === '') {
            $errors['fullName'][] = 'Ce champ est obligatoire.';
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $errors['email'][] = 'Email invalide.';
        }

        if ($password !== '' && strlen($password) < 6) {
            $errors['password'][] = 'Le mot de passe doit contenir au moins 6 caractères.';
        }

        if ($password !== '' && array_key_exists('passwordConfirmation', $payload) && $password !== (string) $payload['passwordConfirmation']) {
            $errors['passwordConfirmation'][] = 'La confirmation du mot de passe ne correspond pas.';
        }

        if ($errors !== []) {
            return ['ok' => false, 'status' => 422, 'errors' => $errors];
        }

        try {
            $existing = $this->auth->findUserByEmail($email);
            if ($existing !== null && (int) $existing['id'] !== (int) $user['id']) {
                return ['ok' => false, 'status' => 422, 'errors' => ['email' => ['Cet email est déjà utilisé.']]];
            }

            $updated = $this->auth->updateUser(
                (int) $user['id'],
                $fullName,
                $email,
                $phone !== '' ? $phone : null,
                $password !== '' ? password_hash($password, PASSWORD_DEFAULT) : null,
            );

            return ['ok' => true, 'data' => $updated];
        } catch (Throwable $exception) {
            return ['ok' => false, 'status' => 422, 'errors' => ['profile' => ['Impossible de mettre à jour le profil pour le moment.']]];
        }
    }

    /** @return array<int, array<string, mixed>> */
    public function admins(): array
    {
        try {
            return $this->auth->usersByRole('admin');
        } catch (Throwable) {
            return [];
        }
    }

    public function createAdmin(array $payload): array
    {
        $errors = $this->validateRegister($payload);
        if ($errors !== []) return ['ok' => false, 'errors' => $errors];

        try {
            $email = strtolower(trim((string) $payload['email']));
            if ($this->auth->findUserByEmail($email) !== null) {
                return ['ok' => false, 'errors' => ['email' => ['Cet email est deja utilise.']]];
            }

            $user = $this->auth->createUser(
                trim((string) $payload['fullName']),
                $email,
                trim((string) ($payload['phone'] ?? '')) ?: null,
                password_hash((string) $payload['password'], PASSWORD_DEFAULT),
                'admin',
            );

            return ['ok' => true, 'data' => $user];
        } catch (Throwable $exception) {
            return ['ok' => false, 'errors' => ['admin' => ['Impossible de créer le compte administrateur pour le moment.']]];
        }
    }

    /** @param array<string, mixed> $actor */
    public function deleteAdmin(int $id, array $actor): array
    {
        if ($id === (int) $actor['id']) {
            return ['ok' => false, 'status' => 422, 'errors' => ['admin' => ['Vous ne pouvez pas supprimer votre propre compte.']]];
        }

        try {
            if ($this->auth->countByRole('admin') <= 1) {
                return ['ok' => false, 'status' => 422, 'errors' => ['admin' => ['Impossible de supprimer le dernier administrateur.']]];
            }

            if (!$this->auth->deleteUserByRole($id, 'admin')) {
                return ['ok' => false, 'status' => 404, 'errors' => ['admin' => ['Administrateur introuvable.']]];
            }

            return ['ok' => true, 'data' => ['id' => $id]];
        } catch (Throwable $exception) {
            return ['ok' => false, 'status' => 422, 'errors' => ['admin' => ['Impossible de supprimer cet administrateur pour le moment.']]];
        }
    }

    private function validateRegister(array $payload): array
    {
        $errors = [];
        foreach (['fullName', 'email', 'password'] as $field) {
            if (trim((string) ($payload[$field] ?? '')) === '') {
                $errors[$field][] = 'Ce champ est obligatoire.';
            }
        }

        if (!filter_var((string) ($payload['email'] ?? ''), FILTER_VALIDATE_EMAIL)) {
            $errors['email'][] = 'Email invalide.';
        }

        if (strlen((string) ($payload['password'] ?? '')) < 6) {
            $errors['password'][] = 'Le mot de passe doit contenir au moins 6 caractères.';
        }

        if (array_key_exists('passwordConfirmation', $payload) && (string) $payload['password'] !== (string) $payload['passwordConfirmation']) {
            $errors['passwordConfirmation'][] = 'La confirmation du mot de passe ne correspond pas.';
        }

        return $errors;
    }
}
