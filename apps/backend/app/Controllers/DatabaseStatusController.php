<?php

declare(strict_types=1);

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;
use Throwable;

final class DatabaseStatusController extends Controller
{
    public function show(Request $request): Response
    {
        $drivers = \PDO::getAvailableDrivers();

        if (!in_array('sqlsrv', $drivers, true)) {
            return $this->json([
                'connected' => false,
                'driver' => 'sqlsrv',
                'message' => 'SQL Server database exists, but PHP pdo_sqlsrv driver is not installed or enabled.',
                'availableDrivers' => $drivers,
            ], 503);
        }

        try {
            $database = Database::connection();
            $tables = (int) $database->query(
                "SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE'"
            )->fetchColumn();

            return $this->json([
                'connected' => true,
                'driver' => 'sqlsrv',
                'database' => getenv('DB_NAME') ?: 'cooperative',
                'tables' => $tables,
                'message' => 'PHP is connected to SQL Server.',
            ]);
        } catch (Throwable $exception) {
            return $this->json([
                'connected' => false,
                'driver' => 'sqlsrv',
                'database' => getenv('DB_NAME') ?: 'cooperative',
                'message' => $exception->getMessage(),
                'availableDrivers' => $drivers,
            ], 503);
        }
    }
}
