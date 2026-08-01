<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\AuthService;
use App\Services\CooperativeRequestService;

final class CooperativeRequestController extends Controller
{
    public function __construct(
        private readonly CooperativeRequestService $service = new CooperativeRequestService(),
        private readonly AuthService $auth = new AuthService(),
    ) {}

    public function index(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        return $this->json(['data' => $this->service->latest()]);
    }

    public function export(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $content = $this->service->exportExcel();

        return new Response(
            $content ?? '',
            200,
            [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition' => 'attachment; filename="classification-cooperatives.xlsx"',
            ],
        );
    }

    public function exportOne(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $id = (int) $request->param('id');
        $content = $this->service->exportExcel($id);
        if ($content === null) {
            return $this->json(['message' => 'Demande introuvable.'], 404);
        }

        return new Response(
            $content,
            200,
            [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                'Content-Disposition' => 'attachment; filename="demande-cooperative-' . $id . '.xlsx"',
            ],
        );
    }

    public function store(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if ($user === null) {
            return $this->json(['message' => 'Connectez-vous pour deposer une demande.'], 401);
        }

        if (($user['role'] ?? null) !== 'cooperative') {
            return $this->json(['message' => 'Les demandes doivent etre deposees depuis un compte cooperatif.'], 403);
        }

        $result = $this->service->submit($request->input(), (int) $user['id']);

        if ($result['ok'] === false) {
            return $this->json([
                'message' => 'Veuillez vérifier les informations envoyées.',
                'errors' => $result['errors'],
            ], 422);
        }

        return $this->json(['data' => $result['data']], 201);
    }

    public function mine(Request $request): Response
    {
        $user = $this->auth->currentUser($request);

        if ($user === null) {
            return $this->json(['message' => 'Non authentifié.'], 401);
        }

        if (($user['role'] ?? null) !== 'cooperative') {
            return $this->json(['message' => 'Réservé aux comptes coopératifs.'], 403);
        }

        return $this->json(['data' => $this->service->forUser((int) $user['id'], (string) $user['email'])]);
    }

    public function show(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if ($user === null) {
            return $this->json(['message' => 'Non authentifie.'], 401);
        }

        if (!$this->service->canAccess((int) $request->param('id'), $user)) {
            return $this->json(['message' => 'Vous ne pouvez consulter que vos propres demandes.'], 403);
        }

        $item = $this->service->find((int) $request->param('id'));

        if ($item === null) {
            return $this->json(['message' => 'Demande introuvable.'], 404);
        }

        return $this->json(['data' => $item]);
    }

    public function update(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if ($user === null) {
            return $this->json(['message' => 'Non authentifie.'], 401);
        }

        if (!$this->service->canAccess((int) $request->param('id'), $user)) {
            return $this->json(['message' => 'Vous ne pouvez modifier que vos propres demandes.'], 403);
        }

        $result = $this->service->updateDetails((int) $request->param('id'), $request->input());

        if ($result['ok'] === false) {
            return $this->json([
                'message' => 'Impossible de mettre à jour la demande.',
                'errors' => $result['errors'],
            ], 422);
        }

        return $this->json(['data' => $result['data']]);
    }

    public function updateStatus(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $result = $this->service->updateStatus((int) $request->param('id'), $request->input(), $user);

        if ($result['ok'] === false) {
            return $this->json([
                'message' => 'Impossible de mettre à jour le statut.',
                'errors' => $result['errors'],
            ], 422);
        }

        return $this->json(['data' => $result['data']]);
    }

    public function activity(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if ($user === null) {
            return $this->json(['message' => 'Non authentifie.'], 401);
        }

        if (!$this->service->canAccess((int) $request->param('id'), $user)) {
            return $this->json(['message' => 'Acces non autorise.'], 403);
        }

        return $this->json(['data' => $this->service->activity((int) $request->param('id'))]);
    }

    public function notifications(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        return $this->json(['data' => $this->service->notifications((int) $user['id'])]);
    }

    public function markNotificationRead(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $result = $this->service->markNotificationRead((int) $request->param('id'), (int) $user['id']);
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de marquer cette notification comme lue.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['message' => 'Notification marquee comme lue.', 'data' => $result['data']]);
    }

    public function markAllNotificationsRead(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isAdmin($user)) {
            return $this->json(['message' => 'Acces reserve a l administration.'], $user === null ? 401 : 403);
        }

        $result = $this->service->markAllNotificationsRead((int) $user['id']);
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de marquer les notifications comme lues.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['message' => 'Notifications marquees comme lues.', 'data' => $result['data']]);
    }

    public function cooperativeNotifications(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isCooperative($user)) {
            return $this->json(['message' => 'Acces reserve aux cooperatives.'], $user === null ? 401 : 403);
        }

        return $this->json([
            'data' => $this->service->cooperativeNotifications((int) $user['id'], (string) $user['email']),
        ]);
    }

    public function markCooperativeNotificationRead(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isCooperative($user)) {
            return $this->json(['message' => 'Acces reserve aux cooperatives.'], $user === null ? 401 : 403);
        }

        $result = $this->service->markCooperativeNotificationRead(
            (int) $request->param('id'),
            (int) $user['id'],
            (string) $user['email'],
        );
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Notification introuvable.', 'errors' => $result['errors']], 404);
        }

        return $this->json(['message' => 'Notification marquee comme lue.', 'data' => $result['data']]);
    }

    public function markAllCooperativeNotificationsRead(Request $request): Response
    {
        $user = $this->auth->currentUser($request);
        if (!$this->isCooperative($user)) {
            return $this->json(['message' => 'Acces reserve aux cooperatives.'], $user === null ? 401 : 403);
        }

        $result = $this->service->markAllCooperativeNotificationsRead((int) $user['id'], (string) $user['email']);
        if ($result['ok'] === false) {
            return $this->json(['message' => 'Impossible de marquer les notifications comme lues.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['message' => 'Notifications marquees comme lues.', 'data' => $result['data']]);
    }

    public function destroy(Request $request): Response
    {
        $user = $this->auth->currentUser($request);

        if ($user === null) {
            return $this->json(['message' => 'Non authentifié.'], 401);
        }

        $result = $this->service->delete((int) $request->param('id'), $user);

        if ($result['ok'] === false) {
            return $this->json([
                'message' => $result['errors']['auth'][0] ?? $result['errors']['request'][0] ?? 'Impossible de supprimer la demande.',
                'errors' => $result['errors'],
            ], (int) ($result['status'] ?? 422));
        }

        return $this->json(['message' => 'Demande supprimée.', 'data' => $result['data']]);
    }
    private function isAdmin(?array $user): bool
    {
        return $user !== null && ($user['role'] ?? null) === 'admin';
    }

    private function isCooperative(?array $user): bool
    {
        return $user !== null && ($user['role'] ?? null) === 'cooperative';
    }
}
