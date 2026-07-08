<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\ExhibitionService;

final class ExhibitionController extends Controller
{
    public function __construct(private readonly ExhibitionService $service = new ExhibitionService()) {}

    public function index(Request $request): Response
    {
        return $this->json(['data' => $this->service->publicAgenda()]);
    }

    public function apply(Request $request): Response
    {
        $result = $this->service->registerStandApplication($request->input());

        if ($result['ok'] === false) {
            return $this->json(['message' => 'Veuillez vérifier les informations envoyées.', 'errors' => $result['errors']], 422);
        }

        return $this->json(['data' => $result], 201);
    }
}
