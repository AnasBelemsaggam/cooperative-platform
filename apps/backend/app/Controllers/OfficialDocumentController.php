<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\AuthService;
use App\Services\OfficialDocumentService;

final class OfficialDocumentController extends Controller
{
    public function __construct(
        private readonly OfficialDocumentService $service = new OfficialDocumentService(),
        private readonly AuthService $auth = new AuthService(),
    ) {}

    public function index(Request $request): Response
    {
        return $this->json(['data' => $this->service->library()]);
    }

    public function adminIndex(Request $request): Response
    {
        if (!$this->isAdmin($request)) {
            return $this->json(['message' => 'Accès réservé à l’administration.'], $this->auth->currentUser($request) === null ? 401 : 403);
        }

        return $this->json(['data' => $this->service->library()]);
    }

    public function store(Request $request): Response
    {
        if (!$this->isAdmin($request)) {
            return $this->json(['message' => 'Accès réservé à l’administration.'], $this->auth->currentUser($request) === null ? 401 : 403);
        }

        $result = $this->service->create($request->input(), $request->file('file'));
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Création du document impossible.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']], 201);
    }

    public function update(Request $request): Response
    {
        if (!$this->isAdmin($request)) {
            return $this->json(['message' => 'Accès réservé à l’administration.'], $this->auth->currentUser($request) === null ? 401 : 403);
        }

        $result = $this->service->update((int) $request->param('id'), $request->input(), $request->file('file'));
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Mise à jour du document impossible.', 'errors' => $result['errors']], (int) ($result['status'] ?? 422));
        }

        return $this->json(['data' => $result['data']]);
    }

    public function destroy(Request $request): Response
    {
        if (!$this->isAdmin($request)) {
            return $this->json(['message' => 'Accès réservé à l’administration.'], $this->auth->currentUser($request) === null ? 401 : 403);
        }

        $result = $this->service->delete((int) $request->param('id'));
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Suppression du document impossible.', 'errors' => $result['errors']], (int) ($result['status'] ?? 422));
        }

        return $this->json(['message' => 'Document supprimé.', 'data' => $result['data']]);
    }

    private function isAdmin(Request $request): bool
    {
        $user = $this->auth->currentUser($request);
        return $user !== null && ($user['role'] ?? null) === 'admin';
    }
}
