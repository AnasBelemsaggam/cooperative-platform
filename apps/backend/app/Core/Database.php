<?php

declare(strict_types=1);

namespace App\Core;

use PDO;

final class Database
{
    private static ?PDO $connection = null;

    public static function connection(): PDO
    {
        if (self::$connection === null) {
            $connection = getenv('DB_CONNECTION') ?: 'sqlsrv';
            $host = getenv('DB_HOST') ?: 'localhost';
            $port = getenv('DB_PORT') ?: '';
            $database = getenv('DB_NAME') ?: 'cooperative';

            if ($connection !== 'sqlsrv') {
                throw new \RuntimeException('Only SQL Server is configured for this project. Set DB_CONNECTION=sqlsrv.');
            }

            $server = $port === '' ? $host : "{$host},{$port}";

            $dsn = sprintf(
                'sqlsrv:Server=%s;Database=%s;TrustServerCertificate=%s',
                $server,
                $database,
                (getenv('DB_TRUST_SERVER_CERTIFICATE') ?: 'true') === 'true' ? 'true' : 'false',
            );

            $user = getenv('DB_USER') ?: '';
            $password = getenv('DB_PASSWORD') ?: '';
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ];

            self::$connection = $user === ''
                ? new PDO($dsn, options: $options)
                : new PDO($dsn, $user, $password, $options);
        }
        return self::$connection;
    }
}
