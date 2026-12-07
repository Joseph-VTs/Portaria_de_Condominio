<?php
declare(strict_types=1);

date_default_timezone_set('America/Sao_Paulo');

function carregarEnv(string $caminhoArquivo): void
{
    if (!is_file($caminhoArquivo) || !is_readable($caminhoArquivo)) {
        throw new RuntimeException('Arquivo .env não encontrado ou sem permissão de leitura.');
    }

    $linhas = file($caminhoArquivo, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($linhas === false) {
        throw new RuntimeException('Falha ao ler o arquivo .env.');
    }

    foreach ($linhas as $linha) {
        $linha = trim($linha);

        if ($linha === '' || str_starts_with($linha, '#') || !str_contains($linha, '=')) {
            continue;
        }

        [$chave, $valor] = explode('=', $linha, 2);
        $chave = trim($chave);
        $valor = trim($valor);

        // Remove aspas simples ou duplas ao redor do valor, se existirem
        if (
            (str_starts_with($valor, '"') && str_ends_with($valor, '"')) ||
            (str_starts_with($valor, "'") && str_ends_with($valor, "'"))
        ) {
            $valor = substr($valor, 1, -1);
        }

        $_ENV[$chave] = $valor;
        putenv("{$chave}={$valor}");
    }
}

try {
    $envPath = dirname(__DIR__) . '/config/.env';
    carregarEnv($envPath);

    $obrigatorias = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER'];
    foreach ($obrigatorias as $var) {
        $valor = $_ENV[$var] ?? getenv($var);
        if ($valor === false || trim((string) $valor) === '') {
            throw new RuntimeException("Variável obrigatória ausente no .env: {$var}");
        }
    }

    $dbHost = trim((string) ($_ENV['DB_HOST'] ?? getenv('DB_HOST')));
    $dbPort = trim((string) ($_ENV['DB_PORT'] ?? getenv('DB_PORT')));
    $dbName = trim((string) ($_ENV['DB_NAME'] ?? getenv('DB_NAME')));
    $dbUser = trim((string) ($_ENV['DB_USER'] ?? getenv('DB_USER')));
    $dbPass = (string) ($_ENV['DB_PASS'] ?? getenv('DB_PASS') ?? '');

    $dsn = "mysql:host={$dbHost};port={$dbPort};dbname={$dbName};charset=utf8mb4";

    $pdo = new PDO($dsn, $dbUser, $dbPass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ]);
} catch (Throwable $e) {
    error_log('Erro de configuração/conexão PDO: ' . $e->getMessage());

    if (!headers_sent()) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
    }

    echo json_encode([
        'ok'       => false,
        'mensagem' => 'Erro de configuração ou conexão com o banco de dados.',
    ]);
    exit;
}