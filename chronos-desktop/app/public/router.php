<?php
// app/public/router.php
// Used by PHP built-in server: php -S host:port -t public router.php
// Routes static files directly, everything else through index/api

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// Serve real static files (css, js, images, fonts) directly
$staticFile = __DIR__ . $uri;
if ($uri !== '/' && file_exists($staticFile) && is_file($staticFile)) {
    // Set correct MIME types
    $ext  = strtolower(pathinfo($staticFile, PATHINFO_EXTENSION));
    $mime = match($ext) {
        'css'   => 'text/css',
        'js'    => 'application/javascript',
        'json'  => 'application/json',
        'png'   => 'image/png',
        'jpg',
        'jpeg'  => 'image/jpeg',
        'ico'   => 'image/x-icon',
        'woff2' => 'font/woff2',
        'woff'  => 'font/woff',
        'ttf'   => 'font/ttf',
        default => 'text/plain',
    };
    header('Content-Type: ' . $mime);
    readfile($staticFile);
    return true;
}

// Route API calls to api.php
if (str_starts_with($uri, '/api')) {
    $_SERVER['SCRIPT_NAME'] = '/api.php';
    require __DIR__ . '/api.php';
    return;
}

// Everything else → index.php (SPA shell)
require __DIR__ . '/index.php';
