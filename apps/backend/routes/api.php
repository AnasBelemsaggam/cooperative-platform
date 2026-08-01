<?php

declare(strict_types=1);

use App\Controllers\HealthController;
use App\Controllers\AuthController;
use App\Controllers\CooperativeRequestController;
use App\Controllers\DatabaseStatusController;
use App\Controllers\ExhibitionController;
use App\Controllers\RequestDocumentController;
use App\Controllers\OfficialDocumentController;
use App\Core\Router;

return static function (Router $router): void {
    $router->get('/api/health', [HealthController::class, 'show']);
    $router->post('/api/auth/register', [AuthController::class, 'register']);
    $router->post('/api/auth/login', [AuthController::class, 'login']);
    $router->get('/api/auth/me', [AuthController::class, 'me']);
    $router->put('/api/auth/me', [AuthController::class, 'updateMe']);
    $router->post('/api/auth/logout', [AuthController::class, 'logout']);
    $router->get('/api/database/status', [DatabaseStatusController::class, 'show']);
    $router->get('/api/exhibitions', [ExhibitionController::class, 'index']);
    $router->post('/api/exhibitions/applications', [ExhibitionController::class, 'apply']);
    $router->get('/api/documents', [OfficialDocumentController::class, 'index']);
    $router->get('/api/admin/exhibitions', [ExhibitionController::class, 'adminIndex']);
    $router->post('/api/admin/exhibitions', [ExhibitionController::class, 'store']);
    $router->post('/api/admin/exhibitions/{id}', [ExhibitionController::class, 'update']);
    $router->put('/api/admin/exhibitions/{id}', [ExhibitionController::class, 'update']);
    $router->delete('/api/admin/exhibitions/{id}', [ExhibitionController::class, 'destroy']);
    $router->get('/api/admin/documents', [OfficialDocumentController::class, 'adminIndex']);
    $router->post('/api/admin/documents', [OfficialDocumentController::class, 'store']);
    $router->put('/api/admin/documents/{id}', [OfficialDocumentController::class, 'update']);
    $router->delete('/api/admin/documents/{id}', [OfficialDocumentController::class, 'destroy']);
    $router->get('/api/admin/notifications', [CooperativeRequestController::class, 'notifications']);
    $router->get('/api/admin/users', [AuthController::class, 'admins']);
    $router->post('/api/admin/users', [AuthController::class, 'createAdmin']);
    $router->delete('/api/admin/users/{id}', [AuthController::class, 'deleteAdmin']);
    $router->put('/api/admin/notifications/read-all', [CooperativeRequestController::class, 'markAllNotificationsRead']);
    $router->put('/api/admin/notifications/{id}/read', [CooperativeRequestController::class, 'markNotificationRead']);
    $router->get('/api/me/notifications', [CooperativeRequestController::class, 'cooperativeNotifications']);
    $router->put('/api/me/notifications/read-all', [CooperativeRequestController::class, 'markAllCooperativeNotificationsRead']);
    $router->put('/api/me/notifications/{id}/read', [CooperativeRequestController::class, 'markCooperativeNotificationRead']);
    $router->get('/api/me/cooperative-requests', [CooperativeRequestController::class, 'mine']);
    $router->get('/api/cooperative-requests', [CooperativeRequestController::class, 'index']);
    $router->get('/api/admin/cooperatives/export', [CooperativeRequestController::class, 'export']);
    $router->get('/api/admin/cooperative-requests/{id}/export', [CooperativeRequestController::class, 'exportOne']);
    $router->post('/api/cooperative-requests', [CooperativeRequestController::class, 'store']);
    $router->get('/api/cooperative-requests/{id}', [CooperativeRequestController::class, 'show']);
    $router->put('/api/cooperative-requests/{id}', [CooperativeRequestController::class, 'update']);
    $router->delete('/api/cooperative-requests/{id}', [CooperativeRequestController::class, 'destroy']);
    $router->put('/api/cooperative-requests/{id}/status', [CooperativeRequestController::class, 'updateStatus']);
    $router->get('/api/cooperative-requests/{id}/activity', [CooperativeRequestController::class, 'activity']);
    $router->get('/api/cooperative-requests/{id}/documents', [RequestDocumentController::class, 'index']);
    $router->put('/api/cooperative-requests/{id}/documents', [RequestDocumentController::class, 'update']);
    $router->post('/api/cooperative-requests/{id}/documents/upload', [RequestDocumentController::class, 'upload']);
    $router->get('/api/cooperative-requests/{id}/documents/{documentType}/download', [RequestDocumentController::class, 'download']);
};
