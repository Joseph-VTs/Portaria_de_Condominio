<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
// $usuario = exigirLoginApi();

try {
    $ruas = $pdo->query('SELECT id, nome FROM ruas ORDER BY nome ASC')->fetchAll();

    $sqlDestinos = "
        SELECT
            l.id AS id_lote,
            l.id_rua,
            r.nome AS nome_rua,
            l.bloco,
            l.numero_lote,
            l.id_proprietario,
            GROUP_CONCAT(DISTINCT NULLIF(TRIM(c.numero), '') ORDER BY c.numero ASC SEPARATOR ', ') AS numeros_casa,
            MIN(COALESCE(c.id_pessoa, l.id_proprietario)) AS id_pessoa_principal
        FROM lotes l
        INNER JOIN ruas r
            ON r.id = l.id_rua
        LEFT JOIN casas c
            ON c.id_lote = l.id
        GROUP BY
            l.id,
            l.id_rua,
            r.nome,
            l.bloco,
            l.numero_lote,
            l.id_proprietario
        ORDER BY r.nome ASC, l.bloco ASC, l.numero_lote ASC
    ";
    $lotesRows = $pdo->query($sqlDestinos)->fetchAll();

    // Busca todas as pessoas vinculadas a cada lote (proprietário e/ou moradores/vinculados em casas)
    $sqlPessoasLote = "
        SELECT DISTINCT
            l.id AS id_lote,
            p.id AS id_pessoa,
            p.nome_completo AS nome_pessoa,
            p.tipo AS tipo_pessoa,
            CASE
                WHEN l.id_proprietario = p.id AND EXISTS (
                    SELECT 1 FROM casas c2 WHERE c2.id_lote = l.id AND c2.id_pessoa = p.id
                ) THEN 'Proprietário / Morador'
                WHEN l.id_proprietario = p.id THEN 'Proprietário'
                ELSE p.tipo
            END AS papel_unidade
        FROM lotes l
        INNER JOIN pessoas p
            ON p.id = l.id_proprietario
            OR EXISTS (
                SELECT 1
                FROM casas c
                WHERE c.id_lote = l.id
                  AND c.id_pessoa = p.id
            )
        ORDER BY p.nome_completo ASC
    ";
    $pessoasPorLote = [];
    foreach ($pdo->query($sqlPessoasLote)->fetchAll() as $rowPessoa) {
        $idLote = (int) $rowPessoa['id_lote'];
        $pessoasPorLote[$idLote][] = [
            'id_pessoa'      => (int) $rowPessoa['id_pessoa'],
            'nome_pessoa'    => (string) $rowPessoa['nome_pessoa'],
            'tipo_pessoa'    => (string) $rowPessoa['tipo_pessoa'],
            'papel_unidade'  => (string) $rowPessoa['papel_unidade'],
        ];
    }

    $destinos = [];
    foreach ($lotesRows as $row) {
        $idLote = (int) $row['id_lote'];
        $pessoasLote = $pessoasPorLote[$idLote] ?? [];
        $nomesPessoas = array_map(static fn(array $p): string => $p['nome_pessoa'], $pessoasLote);

        $numeroCasa = trim((string) ($row['numeros_casa'] ?? ''));
        if ($numeroCasa === '') {
            $numeroCasa = '-';
        }

        $pessoaPrincipal = $pessoasLote[0] ?? null;

        $destinos[] = [
            'id_lote'        => $idLote,
            'id_rua'         => (int) $row['id_rua'],
            'nome_rua'       => (string) $row['nome_rua'],
            'bloco'          => (string) ($row['bloco'] ?? ''),
            'numero_lote'    => $row['numero_lote'],
            'numero_casa'    => $numeroCasa,
            'id_pessoa'      => $pessoaPrincipal['id_pessoa'] ?? null,
            'nome_pessoa'    => $nomesPessoas !== [] ? implode(', ', $nomesPessoas) : 'Sem morador/proprietário',
            'tipo_pessoa'    => $pessoaPrincipal['tipo_pessoa'] ?? '',
            'pessoas_unidade'=> $pessoasLote,
        ];
    }

    // Ordena por nome da primeira pessoa vinculada para manter a busca/seleção intuitiva
    usort($destinos, static function (array $a, array $b): int {
        $cmpNome = strcasecmp((string) $a['nome_pessoa'], (string) $b['nome_pessoa']);
        if ($cmpNome !== 0) {
            return $cmpNome;
        }
        return (int) $a['id_lote'] <=> (int) $b['id_lote'];
    });

    echo json_encode([
        'ok'       => true,
        'ruas'     => $ruas,
        'destinos' => $destinos,
    ]);
} catch (PDOException $e) {
    error_log('Erro ao listar destinos: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao carregar destinos.']);
}