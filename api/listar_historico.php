<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';

$usuario = exigirLoginApi();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
    exit;
}

$perfil = (string) ($usuario['perfil'] ?? '');
$podeVerDadosSensiveis = in_array($perfil, ['desenvolvedor', 'sindico_adm'], true);

$origemFiltro = trim((string) ($_GET['origem'] ?? ''));
$statusFiltro = trim((string) ($_GET['status'] ?? ''));
$dataIni      = trim((string) ($_GET['data_ini'] ?? ''));
$dataFim      = trim((string) ($_GET['data_fim'] ?? ''));
$ruaFiltro    = trim((string) ($_GET['id_rua'] ?? ''));
$blocoFiltro  = strtoupper(trim((string) ($_GET['bloco'] ?? '')));
$buscaFiltro  = trim((string) ($_GET['busca'] ?? ''));

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();
    $blocosRows = $pdo->query('SELECT DISTINCT bloco FROM lotes WHERE bloco <> "" ORDER BY bloco ASC')->fetchAll();

    $registros = [];

    if ($origemFiltro === '' || $origemFiltro === 'visitante') {
        $sqlVis = "
            SELECT
                mv.id AS id_movimentacao,
                vis.tipo AS subtipo,
                vis.primeiro_nome AS nome_pessoa,
                vis.tipo_documento,
                vis.numero_documento,
                vis.bloqueado,
                mv.entrada_em,
                mv.saida_em,
                mv.obs,
                l.id AS id_lote,
                l.id_rua,
                r.nome AS nome_rua,
                l.bloco,
                l.numero_lote,
                vv.modelo AS veiculo_modelo,
                vv.cor AS veiculo_cor,
                vv.tipo_placa,
                vv.numero_placa
            FROM movimentacoes_visitantes mv
            INNER JOIN visitantes vis ON vis.id = mv.id_visitante
            INNER JOIN lotes l ON l.id = mv.id_lote_destino
            INNER JOIN ruas r ON r.id = l.id_rua
            LEFT JOIN veiculos_visitantes vv ON vv.id = mv.id_veiculo_visitante
            WHERE 1 = 1
        ";
        $paramsVis = [];

        if ($statusFiltro === 'aberto') {
            $sqlVis .= ' AND mv.saida_em IS NULL';
        } elseif ($statusFiltro === 'finalizado') {
            $sqlVis .= ' AND mv.saida_em IS NOT NULL';
        }

        if ($dataIni !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dataIni)) {
            $sqlVis .= ' AND DATE(mv.entrada_em) >= :data_ini';
            $paramsVis[':data_ini'] = $dataIni;
        }

        if ($dataFim !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dataFim)) {
            $sqlVis .= ' AND DATE(mv.entrada_em) <= :data_fim';
            $paramsVis[':data_fim'] = $dataFim;
        }

        if ($ruaFiltro !== '' && ctype_digit($ruaFiltro)) {
            $sqlVis .= ' AND l.id_rua = :id_rua';
            $paramsVis[':id_rua'] = (int) $ruaFiltro;
        }

        if ($blocoFiltro !== '') {
            $sqlVis .= ' AND UPPER(l.bloco) = :bloco';
            $paramsVis[':bloco'] = $blocoFiltro;
        }

        if ($buscaFiltro !== '') {
            $like = '%' . $buscaFiltro . '%';
            $likePlacaSemHifen = '%' . str_replace('-', '', strtoupper($buscaFiltro)) . '%';
            $sqlVis .= ' AND (
                vis.primeiro_nome LIKE :b1
                OR COALESCE(mv.obs, "") LIKE :b2
                OR r.nome LIKE :b3
                OR CAST(l.numero_lote AS CHAR) LIKE :b4
                OR COALESCE(vv.numero_placa, "") LIKE :b5
                OR REPLACE(COALESCE(vv.numero_placa, ""), "-", "") LIKE :b6
            )';
            $paramsVis[':b1'] = $like;
            $paramsVis[':b2'] = $like;
            $paramsVis[':b3'] = $like;
            $paramsVis[':b4'] = $like;
            $paramsVis[':b5'] = $like;
            $paramsVis[':b6'] = $likePlacaSemHifen;
        }

        $sqlVis .= ' ORDER BY mv.entrada_em DESC, mv.id DESC LIMIT 200';
        $stmtVis = $pdo->prepare($sqlVis);
        $stmtVis->execute($paramsVis);

        foreach ($stmtVis->fetchAll() as $linha) {
            $item = [
                'chave_registro' => 'vis-' . (int) $linha['id_movimentacao'],
                'origem'         => 'Visitante',
                'subtipo'        => (string) ($linha['subtipo'] ?? ''),
                'nome_pessoa'    => (string) $linha['nome_pessoa'],
                'entrada_em'     => (string) $linha['entrada_em'],
                'saida_em'       => $linha['saida_em'] !== null ? (string) $linha['saida_em'] : null,
                'obs'            => $linha['obs'] !== null ? (string) $linha['obs'] : '',
                'nome_rua'       => (string) ($linha['nome_rua'] ?? ''),
                'bloco'          => (string) ($linha['bloco'] ?? ''),
                'numero_lote'    => (string) ($linha['numero_lote'] ?? ''),
                'veiculo_modelo' => (string) ($linha['veiculo_modelo'] ?? ''),
                'veiculo_cor'    => (string) ($linha['veiculo_cor'] ?? ''),
                'tipo_placa'     => (string) ($linha['tipo_placa'] ?? ''),
                'numero_placa'   => (string) ($linha['numero_placa'] ?? ''),
            ];

            if ($podeVerDadosSensiveis) {
                $item['tipo_documento']   = (string) ($linha['tipo_documento'] ?? '');
                $item['numero_documento'] = (string) ($linha['numero_documento'] ?? '');
                $item['bloqueado']        = (int) ($linha['bloqueado'] ?? 0);
            } else {
                $item['tipo_documento']   = null;
                $item['numero_documento'] = null;
                $item['bloqueado']        = null;
            }

            $registros[] = $item;
        }
    }

    if ($origemFiltro === '' || $origemFiltro === 'morador') {
        $sqlMor = "
            SELECT
                mm.id AS id_movimentacao,
                p.tipo AS subtipo,
                p.nome_completo AS nome_pessoa,
                p.tipo_documento,
                p.numero_documento,
                p.bloqueado,
                mm.entrada_em,
                mm.saida_em,
                v.modelo AS veiculo_modelo,
                v.cor AS veiculo_cor,
                v.tipo_placa,
                v.numero_placa,
                (
                    SELECT r2.nome
                    FROM lotes l2
                    INNER JOIN ruas r2 ON r2.id = l2.id_rua
                    LEFT JOIN casas c2 ON c2.id_lote = l2.id
                    WHERE l2.id_proprietario = p.id OR c2.id_pessoa = p.id
                    ORDER BY l2.id ASC
                    LIMIT 1
                ) AS nome_rua,
                (
                    SELECT l2.bloco
                    FROM lotes l2
                    LEFT JOIN casas c2 ON c2.id_lote = l2.id
                    WHERE l2.id_proprietario = p.id OR c2.id_pessoa = p.id
                    ORDER BY l2.id ASC
                    LIMIT 1
                ) AS bloco,
                (
                    SELECT l2.numero_lote
                    FROM lotes l2
                    LEFT JOIN casas c2 ON c2.id_lote = l2.id
                    WHERE l2.id_proprietario = p.id OR c2.id_pessoa = p.id
                    ORDER BY l2.id ASC
                    LIMIT 1
                ) AS numero_lote,
                (
                    SELECT l2.id_rua
                    FROM lotes l2
                    LEFT JOIN casas c2 ON c2.id_lote = l2.id
                    WHERE l2.id_proprietario = p.id OR c2.id_pessoa = p.id
                    ORDER BY l2.id ASC
                    LIMIT 1
                ) AS id_rua
            FROM movimentacoes_moradores mm
            INNER JOIN veiculos v ON v.id = mm.id_veiculo
            INNER JOIN pessoas p ON p.id = v.id_proprietario
            WHERE 1 = 1
        ";
        $paramsMor = [];

        if ($statusFiltro === 'aberto') {
            $sqlMor .= ' AND mm.saida_em IS NULL';
        } elseif ($statusFiltro === 'finalizado') {
            $sqlMor .= ' AND mm.saida_em IS NOT NULL';
        }

        if ($dataIni !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dataIni)) {
            $sqlMor .= ' AND DATE(mm.entrada_em) >= :data_ini';
            $paramsMor[':data_ini'] = $dataIni;
        }

        if ($dataFim !== '' && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dataFim)) {
            $sqlMor .= ' AND DATE(mm.entrada_em) <= :data_fim';
            $paramsMor[':data_fim'] = $dataFim;
        }

        if ($ruaFiltro !== '' && ctype_digit($ruaFiltro)) {
            $sqlMor .= ' AND EXISTS (
                SELECT 1
                FROM lotes lr
                LEFT JOIN casas cr ON cr.id_lote = lr.id
                WHERE (lr.id_proprietario = p.id OR cr.id_pessoa = p.id)
                  AND lr.id_rua = :id_rua
            )';
            $paramsMor[':id_rua'] = (int) $ruaFiltro;
        }

        if ($blocoFiltro !== '') {
            $sqlMor .= ' AND EXISTS (
                SELECT 1
                FROM lotes lb
                LEFT JOIN casas cb ON cb.id_lote = lb.id
                WHERE (lb.id_proprietario = p.id OR cb.id_pessoa = p.id)
                  AND UPPER(lb.bloco) = :bloco
            )';
            $paramsMor[':bloco'] = $blocoFiltro;
        }

        if ($buscaFiltro !== '') {
            $like = '%' . $buscaFiltro . '%';
            $likePlacaSemHifen = '%' . str_replace('-', '', strtoupper($buscaFiltro)) . '%';
            $sqlMor .= ' AND (
                p.nome_completo LIKE :b1
                OR COALESCE(v.numero_placa, "") LIKE :b2
                OR REPLACE(COALESCE(v.numero_placa, ""), "-", "") LIKE :b3
                OR EXISTS (
                    SELECT 1
                    FROM lotes ls
                    INNER JOIN ruas rs ON rs.id = ls.id_rua
                    LEFT JOIN casas cs ON cs.id_lote = ls.id
                    WHERE (ls.id_proprietario = p.id OR cs.id_pessoa = p.id)
                      AND (rs.nome LIKE :b4 OR CAST(ls.numero_lote AS CHAR) LIKE :b5)
                )
            )';
            $paramsMor[':b1'] = $like;
            $paramsMor[':b2'] = $like;
            $paramsMor[':b3'] = $likePlacaSemHifen;
            $paramsMor[':b4'] = $like;
            $paramsMor[':b5'] = $like;
        }

        $sqlMor .= ' ORDER BY mm.entrada_em DESC, mm.id DESC LIMIT 200';
        $stmtMor = $pdo->prepare($sqlMor);
        $stmtMor->execute($paramsMor);

        foreach ($stmtMor->fetchAll() as $linha) {
            $item = [
                'chave_registro' => 'mor-' . (int) $linha['id_movimentacao'],
                'origem'         => 'Morador',
                'subtipo'        => (string) ($linha['subtipo'] ?? ''),
                'nome_pessoa'    => (string) $linha['nome_pessoa'],
                'entrada_em'     => (string) $linha['entrada_em'],
                'saida_em'       => $linha['saida_em'] !== null ? (string) $linha['saida_em'] : null,
                'obs'            => '',
                'nome_rua'       => (string) ($linha['nome_rua'] ?? ''),
                'bloco'          => (string) ($linha['bloco'] ?? ''),
                'numero_lote'    => (string) ($linha['numero_lote'] ?? ''),
                'veiculo_modelo' => (string) ($linha['veiculo_modelo'] ?? ''),
                'veiculo_cor'    => (string) ($linha['veiculo_cor'] ?? ''),
                'tipo_placa'     => (string) ($linha['tipo_placa'] ?? ''),
                'numero_placa'   => (string) ($linha['numero_placa'] ?? ''),
            ];

            if ($podeVerDadosSensiveis) {
                $item['tipo_documento']   = (string) ($linha['tipo_documento'] ?? '');
                $item['numero_documento'] = (string) ($linha['numero_documento'] ?? '');
                $item['bloqueado']        = (int) ($linha['bloqueado'] ?? 0);
            } else {
                $item['tipo_documento']   = null;
                $item['numero_documento'] = null;
                $item['bloqueado']        = null;
            }

            $registros[] = $item;
        }
    }

    usort($registros, static function (array $a, array $b): int {
        return strcmp((string) $b['entrada_em'], (string) $a['entrada_em']);
    });

    $registros = array_slice($registros, 0, 300);

    echo json_encode([
        'ok'                       => true,
        'pode_ver_dados_sensiveis' => $podeVerDadosSensiveis,
        'ruas'                     => $ruas,
        'blocos'                   => array_column($blocosRows, 'bloco'),
        'registros'                => $registros,
    ]);
} catch (Throwable $e) {
    error_log('Erro ao listar histórico: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'ok'       => false,
        'mensagem' => 'Erro ao consultar histórico de acessos: ' . $e->getMessage(),
    ]);
}