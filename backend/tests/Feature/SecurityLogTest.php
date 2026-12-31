<?php

namespace Tests\Feature;

use App\Support\SecurityLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Log;
use Monolog\Handler\TestHandler;
use Tests\Concerns\MakesSakaniData;
use Tests\TestCase;

class SecurityLogTest extends TestCase
{
    use MakesSakaniData, RefreshDatabase;

    public function test_logins_are_recorded_without_the_typed_secrets(): void
    {
        config(['logging.channels.security' => ['driver' => 'monolog', 'handler' => TestHandler::class]]);
        $this->makeAdmin('khaled', 'right-password-1');

        $this->postJson('/api/login', ['username' => 'typed-secret', 'password' => 'typed-secret'])->assertStatus(401);
        $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'typed-secret'])->assertStatus(401);
        $this->postJson('/api/login', ['username' => 'khaled', 'password' => 'right-password-1'])->assertOk();

        $records = Log::channel(SecurityLog::CHANNEL)->getLogger()->getHandlers()[0]->getRecords();

        $this->assertSame(['login.failed', 'login.failed', 'login.success'], array_column($records, 'message'));
        $this->assertStringNotContainsString('typed-secret', json_encode(array_column($records, 'context')));
    }
}
