<?php

declare(strict_types=1);

use App\Core\Env;
use App\Core\Router;

Env::load(dirname(__DIR__) . '/.env');

$router = new Router();
(require dirname(__DIR__) . '/routes/api.php')($router);

return $router;

