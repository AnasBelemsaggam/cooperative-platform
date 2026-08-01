<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\AuthService;
use App\Services\CooperativeRequestService;
use App\Services\RequestDocumentService;

final class RequestDocumentController extends Controller
{
    public function __construct(
        private readonly RequestDocumentService $service = new RequestDocumentService(),
        private readonly AuthService $auth = new AuthService(),
        private readonly CooperativeRequestService $requests = new CooperativeRequestService(),
    ) {}

    public function index(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->canAccessRequest((int) $request->param('id'), $user)) {
            return $this->json(['message' => 'Acces non autorise.'], $user === null ? 401 : 403);
        }

        $result = $this->service->checklist((int) $request->param('id'));

        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de charger les documents.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']]);
    }

    public function update(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $result = $this->service->updateStatus((int) $request->param('id'), $request->input(), $user);

        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de mettre à jour le document.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']]);
    }

    public function upload(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if ($user === null) {
            return $this->json(['message' => 'Non authentifie.'], 401);
        }

        if (($user['role'] ?? null) !== 'cooperative' || !$this->requests->canAccess((int) $request->param('id'), $user)) {
            return $this->json(['message' => 'Vous ne pouvez televerser que les documents de vos propres demandes.'], 403);
        }

        $result = $this->service->upload(
            (int) $request->param('id'),
            (string) $request->input('documentType'),
            $request->file('file'),
            $user,
        );

        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de téléverser le document.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result['data']], 201);
    }

    public function download(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->canAccessRequest((int) $request->param('id'), $user)) {
            return $this->json(['message' => 'Acces non autorise.'], $user === null ? 401 : 403);
        }

        $storedFile = $this->service->storedFile((int) $request->param('id'), (string) $request->param('documentType'));

        if ($storedFile === null) {
            return $this->json(['message' => 'Document introuvable.'], 404);
        }

        $absolutePath = dirname(__DIR__, 2) . '/' . $storedFile['filePath'];
        if (!is_file($absolutePath)) {
            return $this->json(['message' => 'Fichier introuvable sur le serveur.'], 404);
        }

        $extension = strtolower(pathinfo($absolutePath, PATHINFO_EXTENSION));
        $contentTypes = [
            'pdf' => 'application/pdf',
            'jpg' => 'image/jpeg',
            'jpeg' => 'image/jpeg',
            'png' => 'image/png',
        ];

        return Response::file(
            $absolutePath,
            basename($absolutePath),
            $contentTypes[$extension] ?? 'application/octet-stream',
        );
    }

    private function canAccessRequest(int $id, ?array $user): bool
    {
        return $user !== null && $this->requests->canAccess($id, $user);
    }

    private function isAdmin(?array $user): bool
    {
        return $user !== null && ($user['role'] ?? null) === 'admin';
    }
}
