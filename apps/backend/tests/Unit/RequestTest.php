<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Core\Request;
use PHPUnit\Framework\TestCase;

final class RequestTest extends TestCase
{
    public function testItReadsInputFromBody(): void
    {
        $request = new Request('POST', '/api/example', [], ['name' => 'Cooperative']);
        self::assertSame('Cooperative', $request->input('name'));
    }
}

