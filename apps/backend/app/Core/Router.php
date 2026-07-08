<?php

declare(strict_types=1);

namespace App\Core;

final class Router
{
    private array $routes = [];

    public function get(string $path, array $handler): void { $this->add('GET', $path, $handler); }
    public function post(string $path, array $handler): void { $this->add('POST', $path, $handler); }
    public function put(string $path, array $handler): void { $this->add('PUT', $path, $handler); }
    public function delete(string $path, array $handler): void { $this->add('DELETE', $path, $handler); }

    public function add(string $method, string $path, array $handler): void
    {
        $path = rtrim($path, '/') ?: '/';
        preg_match_all('/\{([A-Za-z_][A-Za-z0-9_]*)\}/', $path, $matches);
        $pattern = '#^' . preg_replace('/\\\\\{[A-Za-z_][A-Za-z0-9_]*\\\\\}/', '([^/]+)', preg_quote($path, '#')) . '$#';

        $this->routes[$method][] = [
            'pattern' => $pattern,
            'params' => $matches[1],
            'handler' => $handler,
        ];
    }

    public function dispatch(Request $request): void
    {
        if ($request->method === 'OPTIONS') {
            Response::json([], 204)->send();
            return;
        }

        $match = $this->match($request);
        if ($match === null) {
            Response::json(['message' => 'Route not found'], 404)->send();
            return;
        }

        [$handler, $request] = $match;
        [$controller, $action] = $handler;
        (new $controller())->{$action}($request)->send();
    }

    private function match(Request $request): ?array
    {
        foreach ($this->routes[$request->method] ?? [] as $route) {
            if (!preg_match($route['pattern'], $request->path, $matches)) {
                continue;
            }

            array_shift($matches);
            return [
                $route['handler'],
                $request->withParams(array_combine($route['params'], $matches) ?: []),
            ];
        }

        return null;
    }
}
