<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\AuthService;

final class AuthController extends Controller
{
    public function __construct(private readonly AuthService $auth = new AuthService()) {}

    public function register(Request $request): Response
    {
        $result = $this->auth->register($request->input());
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Inscription impossible.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']], 201);
    }

    public function login(Request $request): Response
    {
        $result = $this->auth->login($request->input());
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Connexion impossible.', 'errors' => $result['errors']], 401);
        }

        return $this->json(['data' => $result['data']]);
    }

    public function me(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if ($user === null) {
            return $this->json(['message' => 'Non authentifie.'], 401);
        }

        return $this->json(['data' => $user]);
    }

    public function updateMe(Request $request): Response
    {
        $result = $this->auth->updateProfile($request, $request->input());
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Mise à jour du profil impossible.', 'errors' => $result['errors']], (int) ($result['status'] ?? 422));
        }

        return $this->json(['data' => $result['data'], 'message' => 'Profil mis à jour.']);
    }

    public function logout(Request $request): Response
    {
        $this->auth->logout($request);
        return $this->json(['message' => 'Deconnecte.']);
    }

    public function admins(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        return $this->json(['data' => $this->auth->admins()]);
    }

    public function createAdmin(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $result = $this->auth->createAdmin($request->input());
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Creation administrateur impossible.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']], 201);
    }

    public function deleteAdmin(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $result = $this->auth->deleteAdmin((int) $request->param('id'), $user);
        if ($result['ok'] === false) {
            return $this->json([
                'message' => $result['errors']['admin'][0] ?? 'Suppression impossible.',
                'errors' => $result['errors'],
            ], (int) ($result['status'] ?? 422));
        }

        return $this->json(['message' => 'Administrateur supprime.', 'data' => $result['data']]);
    }

    private function isAdmin(?array $user): bool
    {
        return $user !== null && ($user['role'] ?? null) === 'admin';
    }
}
