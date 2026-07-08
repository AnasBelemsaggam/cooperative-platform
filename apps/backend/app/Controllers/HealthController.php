<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Request;
use App\Core\Response;

final class HealthController extends Controller
{
    public function show(Request $request): Response
    {
        return $this->json([
            'status' => 'ok',
            'service' => 'cooperative-api',
            'timestamp' => gmdate(DATE_ATOM),
        ]);
    }
}

