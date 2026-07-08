<?php

declare(strict_types=1);

use App\Controllers\HealthController;
use App\Controllers\CooperativeRequestController;
use App\Controllers\DatabaseStatusController;
use App\Controllers\ExhibitionController;
use App\Controllers\RequestDocumentController;
use App\Controllers\ResourceController;
use App\Core\Router;

return static function (Router $router): void {
    $router->get('/api/health', [HealthController::class, 'show']);
    $router->get('/api/database/status', [DatabaseStatusController::class, 'show']);
    $router->get('/api/exhibitions', [ExhibitionController::class, 'index']);
    $router->post('/api/exhibitions/applications', [ExhibitionController::class, 'apply']);
    $router->get('/api/resources', [ResourceController::class, 'index']);
    $router->get('/api/cooperative-requests', [CooperativeRequestController::class, 'index']);
    $router->post('/api/cooperative-requests', [CooperativeRequestController::class, 'store']);
    $router->get('/api/cooperative-requests/{id}', [CooperativeRequestController::class, 'show']);
    $router->put('/api/cooperative-requests/{id}/status', [CooperativeRequestController::class, 'updateStatus']);
    $router->get('/api/cooperative-requests/{id}/documents', [RequestDocumentController::class, 'index']);
    $router->put('/api/cooperative-requests/{id}/documents', [RequestDocumentController::class, 'update']);
    $router->post('/api/cooperative-requests/{id}/documents/upload', [RequestDocumentController::class, 'upload']);
    $router->get('/api/cooperative-requests/{id}/documents/{documentType}/download', [RequestDocumentController::class, 'download']);
};
