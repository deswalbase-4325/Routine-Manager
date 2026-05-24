<?php
// app/src/Database.php — SQLite connection for desktop mode

class Database
{
    private static ?PDO $instance = null;

    public static function connect(): PDO
    {
        if (self::$instance !== null) {
            return self::$instance;
        }

        // DB path is passed via environment variable from Electron main.js
        // Falls back to a local path for development
        $dbPath = $_ENV['CHRONOS_DB_PATH']
               ?? getenv('CHRONOS_DB_PATH')
               ?? dirname(__DIR__, 2) . '/data/chronos.db';

        // Ensure the directory exists
        $dir = dirname($dbPath);
        if (!is_dir($dir)) {
            mkdir($dir, 0755, true);
        }

        $isNew = !file_exists($dbPath);

        $pdo = new PDO('sqlite:' . $dbPath, null, null, [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);

        // SQLite performance settings
        $pdo->exec("PRAGMA journal_mode=WAL");
        $pdo->exec("PRAGMA foreign_keys=ON");
        $pdo->exec("PRAGMA synchronous=NORMAL");
        $pdo->exec("PRAGMA cache_size=10000");

        // Run schema on first launch (auto-migration)
        if ($isNew) {
            $schemaPath = dirname(__DIR__) . '/database/schema.sql';
            if (file_exists($schemaPath)) {
                $sql = file_get_contents($schemaPath);
                $pdo->exec($sql);
            }
        }

        self::$instance = $pdo;
        return $pdo;
    }

    private function __construct() {}
    private function __clone()     {}
}
