<?php
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function mapaPermissoes(): array
{
    return [
        'desenvolvedor' => [
            'paginas' => ['*'],
            'apis'    => ['*'],
        ],
        'sindico_adm' => [
            'paginas' => [
                'inicio.php',
                'patio.php',
                'visitantes.php',
                'cadastro.php',
                'usuarios.php',
                'pessoas.php',
                'alternar_bloqueio_pessoa.php',
                'estrutura.php',
                'reservas_salao.php',
                'visitantes_historico.php'
            ],
            'apis' => [
                'listar_patio.php',
                'registrar_saida_visitante.php',
                'listar_pessoas.php',
                'usuarios.php',
                'listar_estrutura.php',
                'criar_rua.php',
                'reservas_salao.php',
                'listar_visitantes_historico.php',
                'alternar_bloqueio_pessoa.php'
            ],
        ],
        'funcionario_adm' => [
            'paginas' => [
                'inicio.php',
                'patio.php',
                'visitantes.php',
                'cadastro.php',
                'usuarios.php',
                'pessoas.php',
                'alternar_bloqueio_pessoa.php',
                'estrutura.php',
                'reservas_salao.php',
                'visitantes_historico.php'
            ],
            'apis' => [
                'listar_patio.php',
                'registrar_saida_visitante.php',
                'listar_pessoas.php',
                'usuarios.php',
                'listar_estrutura.php',
                'criar_rua.php',
                'reservas_salao.php',
                'listar_visitantes_historico.php',
                'alternar_bloqueio_pessoa.php'
            ],
        ],
        // Exemplo: funcionário comum restrito apenas a registrar acesso e ver o pátio
        'funcionario' => [
            'paginas' => [
                'inicio.php',
                'patio.php',
                'visitantes.php',
                'pessoas.php',
                'reservas_salao.php',
                'visitantes_historico.php'
            ],
            'apis' => [
                'listar_patio.php',
                'registrar_saida_visitante.php',
                'listar_pessoas.php',
                'reservas_salao.php',
                'listar_visitantes_historico.php'
            ],
        ],
        'morador' => [
            'paginas' => [
                'morador_visitas.php',
            ],
            'apis' => [],
        ],
    ];
}

function usuarioLogado(): ?array
{
    return $_SESSION['usuario'] ?? null;
}

function ehDesenvolvedor(?array $usuario = null): bool
{
    $u = $usuario ?? usuarioLogado();
    return $u !== null && ($u['perfil'] ?? '') === 'desenvolvedor';
}

function ehSindicoAdm(?array $usuario = null): bool
{
    $u = $usuario ?? usuarioLogado();
    if ($u === null) {
        return false;
    }
    $perfil = $u['perfil'] ?? '';
    return $perfil === 'sindico_adm' || $perfil === 'desenvolvedor';
}

function temPermissao(string $tipo, string $recurso, ?array $usuario = null): bool
{
    $u = $usuario ?? usuarioLogado();
    if ($u === null) {
        return false;
    }

    $perfil = (string) ($u['perfil'] ?? '');
    $mapa = mapaPermissoes();
    $regras = $mapa[$perfil][$tipo] ?? [];

    if (in_array('*', $regras, true)) {
        return true;
    }

    return in_array($recurso, $regras, true);
}

function exigirLoginPagina(array $perfisPermitidos = [], string $caminhoLogin = 'login.php'): array
{
    $usuario = usuarioLogado();

    if (!$usuario) {
        header("Location: {$caminhoLogin}");
        exit;
    }

    $perfil = (string) ($usuario['perfil'] ?? '');
    if ($perfil === 'desenvolvedor') {
        return $usuario;
    }

    if ($perfisPermitidos !== []) {
        if (!in_array($perfil, $perfisPermitidos, true)) {
            http_response_code(403);
            echo 'Acesso negado para o seu perfil.';
            exit;
        }
        return $usuario;
    }

    $arquivoAtual = basename((string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    if (!temPermissao('paginas', $arquivoAtual, $usuario)) {
        http_response_code(403);
        echo 'Acesso negado para o seu perfil.';
        exit;
    }

    return $usuario;
}

/**
 * Protege o endpoint da API atual automaticamente usando o mapa central.
 */
function exigirLoginApi(array $perfisPermitidos = []): array
{
    $usuario = usuarioLogado();

    if (!$usuario) {
        http_response_code(401);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'mensagem' => 'Sessão expirada. Faça login novamente.']);
        exit;
    }

    $perfil = (string) ($usuario['perfil'] ?? '');
    if ($perfil === 'desenvolvedor') {
        return $usuario;
    }

    if ($perfisPermitidos !== []) {
        if (!in_array($perfil, $perfisPermitidos, true)) {
            http_response_code(403);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['ok' => false, 'mensagem' => 'Você não tem permissão para esta ação.']);
            exit;
        }
        return $usuario;
    }

    $arquivoAtual = basename((string) ($_SERVER['SCRIPT_NAME'] ?? ''));
    if (!temPermissao('apis', $arquivoAtual, $usuario)) {
        http_response_code(403);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => false, 'mensagem' => 'Você não tem permissão para esta ação.']);
        exit;
    }

    return $usuario;
}