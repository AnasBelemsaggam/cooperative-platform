<?php

declare(strict_types=1);

use App\Core\Request;

require dirname(__DIR__) . '/vendor/autoload.php';

$router = require dirname(__DIR__) . '/bootstrap/app.php';
$router->dispatch(Request::capture());

