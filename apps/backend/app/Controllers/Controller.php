<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Response;

abstract class Controller
{
    protected function json(array $data, int $status = 200): Response
    {
        return Response::json($data, $status);
    }
}

