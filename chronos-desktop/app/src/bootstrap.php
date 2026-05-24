<?php
// app/src/bootstrap.php

define('ROOT', dirname(__DIR__));

// ── Load environment ──────────────────────────────────────────
// Electron passes DB path via environment variable directly.
// Also support a .env file for fallback/dev use.
$envFile = ROOT . '/.env';
if (file_exists($envFile)) {
    foreach (file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
        if (str_starts_with(trim($line), '#') || !str_contains($line, '=')) continue;
        [$key, $val] = explode('=', $line, 2);
        $k = trim($key); $v = trim($val);
        $_ENV[$k] = $v;
        putenv("{$k}={$v}");
    }
}

// Timezone
date_default_timezone_set($_ENV['APP_TIMEZONE'] ?? 'UTC');

// ── Error handling ────────────────────────────────────────────
$debug = ($_ENV['APP_DEBUG'] ?? 'false') === 'true';

set_exception_handler(function (Throwable $e) use ($debug) {
    http_response_code(500);
    if (!headers_sent()) header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'error'   => $e->getMessage(),
        'file'    => $debug ? $e->getFile() : '',
        'line'    => $debug ? $e->getLine() : 0,
    ]);
    exit;
});

set_error_handler(function (int $severity, string $message, string $file, int $line) {
    throw new ErrorException($message, 0, $severity, $file, $line);
});

// ── Load all source files ─────────────────────────────────────
$files = [
    ROOT . '/src/Database.php',
    ROOT . '/src/Router.php',
    ROOT . '/src/Models/BaseModel.php',
    ROOT . '/src/Models/TaskModel.php',
    ROOT . '/src/Models/EventModel.php',
    ROOT . '/src/Models/Models.php',
    ROOT . '/src/Controllers/BaseController.php',
    ROOT . '/src/Controllers/Controllers.php',
];

foreach ($files as $file) {
    if (!file_exists($file)) {
        throw new RuntimeException("Required file missing: {$file}");
    }
    require_once $file;
}
