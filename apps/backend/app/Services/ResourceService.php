<?php

declare(strict_types=1);

namespace App\Services;

use App\Repositories\ResourceRepository;

final class ResourceService
{
    public function __construct(private readonly ResourceRepository $resources = new ResourceRepository()) {}

    /** @return array<int, array<string, string>> */
    public function library(): array
    {
        return $this->resources->all();
    }
}
