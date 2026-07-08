<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\CooperativeRequestService;

final class CooperativeRequestController extends Controller
{
    public function __construct(private readonly CooperativeRequestService $service = new CooperativeRequestService()) {}

    public function index(Request $request): Response
    {
        return $this->json(['data' => $this->service->latest()]);
    }

    public function store(Request $request): Response
    {
        $result = $this->service->submit($request->input());

        if ($result['ok'] === false) {
            return $this->json([
                'message' => 'Veuillez vérifier les informations envoyées.',
                'errors' => $result['errors'],
            ], 422);
        }

        return $this->json(['data' => $result['data']], 201);
    }

    public function show(Request $request): Response
    {
        $item = $this->service->find((int) $request->param('id'));

        if ($item === null) {
            return $this->json(['message' => 'Demande introuvable.'], 404);
        }

        return $this->json(['data' => $item]);
    }

    public function updateStatus(Request $request): Response
    {
        $result = $this->service->updateStatus((int) $request->param('id'), $request->input());

        if ($result['ok'] === false) {
            return $this->json([
                'message' => 'Impossible de mettre à jour le statut.',
                'errors' => $result['errors'],
            ], 422);
        }

        return $this->json(['data' => $result['data']]);
    }
}
