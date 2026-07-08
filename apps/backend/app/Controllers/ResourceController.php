<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;
use App\Services\ResourceService;

final class ResourceController extends Controller
{
    public function __construct(private readonly ResourceService $service = new ResourceService()) {}

    public function index(Request $request): Response
    {
        return $this->json(['data' => $this->service->library()]);
    }
}
