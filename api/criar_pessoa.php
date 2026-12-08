<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';

$usuario = exigirLoginApi();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true);

if (!is_array($dados)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'mensagem' => 'JSON inválido.']);
    exit;
}

$tipoPessoa    = trim((string) ($dados['tipo_pessoa'] ?? ''));
$nomeCompleto  = trim((string) ($dados['nome_completo'] ?? ''));
$tipoDocumento = trim((string) ($dados['tipo_documento'] ?? ''));
$numeroDoc     = preg_replace('/\D/', '', (string) ($dados['numero_documento'] ?? ''));
$endereco      = is_array($dados['endereco'] ?? null) ? $dados['endereco'] : [];
$enderecosProp = is_array($dados['enderecos_proprietario'] ?? null) ? $dados['enderecos_proprietario'] : [];
$veiculo       = is_array($dados['veiculo'] ?? null) ? $dados['veiculo'] : null;

$numeroCasa    = trim((string) ($endereco['numero_casa'] ?? ''));

if ($tipoPessoa === '' || $nomeCompleto === '' || $tipoDocumento === '' || $numeroDoc === '') {
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => 'Preencha tipo, nome completo e documento.']);
    exit;
}

try {
    $pdo->beginTransaction();

    // 1. Insere pessoa
    $stmtPessoa = $pdo->prepare('
        INSERT INTO pessoas (tipo, nome_completo, tipo_documento, numero_documento)
        VALUES (:tipo, :nome_completo, :tipo_documento, :numero_documento)
    ');
    $stmtPessoa->execute([
        ':tipo'             => $tipoPessoa,
        ':nome_completo'    => $nomeCompleto,
        ':tipo_documento'   => $tipoDocumento,
        ':numero_documento' => $numeroDoc,
    ]);
    $pessoaId = (int) $pdo->lastInsertId();

    $stmtLote = $pdo->prepare('
        INSERT INTO lotes (bloco, numero_lote, id_proprietario, id_rua)
        VALUES (:bloco, :numero_lote, :id_proprietario, :id_rua)
    ');

    $stmtCasa = $pdo->prepare('
        INSERT INTO casas (numero, id_pessoa, id_lote)
        VALUES (:numero, :id_pessoa, :id_lote)
    ');

    // 2. Define ou cria o(s) lote(s) e casa(s)
    if ($tipoPessoa === 'Proprietário') {
        $listaImoveis = $enderecosProp !== [] ? $enderecosProp : [[
            'id_rua'      => $endereco['id_rua'] ?? 0,
            'bloco'       => $endereco['bloco'] ?? '',
            'numero_lote' => $endereco['numero_lote'] ?? 0,
            'numero_casa' => $numeroCasa,
        ]];

        foreach ($listaImoveis as $indice => $item) {
            if (!is_array($item)) {
                continue;
            }
            $idRua      = (int) ($item['id_rua'] ?? 0);
            $bloco      = strtoupper(trim((string) ($item['bloco'] ?? '')));
            $numeroLote = (int) ($item['numero_lote'] ?? 0);
            $casaItem   = trim((string) ($item['numero_casa'] ?? ''));

            if ($idRua <= 0 || $bloco === '' || $numeroLote <= 0) {
                $numItem = $indice + 1;
                throw new RuntimeException("No lote #{$numItem}, informe Rua, Bloco e Número do Lote.");
            }

            $stmtLote->execute([
                ':bloco'           => $bloco,
                ':numero_lote'     => $numeroLote,
                ':id_proprietario' => $pessoaId,
                ':id_rua'          => $idRua,
            ]);
            $loteId = (int) $pdo->lastInsertId();

            if ($casaItem !== '') {
                $stmtCasa->execute([
                    ':numero'    => $casaItem,
                    ':id_pessoa' => $pessoaId,
                    ':id_lote'   => $loteId,
                ]);
            }
        }
    } else {
        $loteId = (int) ($endereco['id_lote_existente'] ?? 0);
        if ($loteId <= 0) {
            throw new RuntimeException('Selecione o lote correspondente.');
        }

        if ($numeroCasa !== '') {
            $checkCasa = $pdo->prepare('SELECT id FROM casas WHERE id_lote = :id_lote LIMIT 1');
            $checkCasa->execute([':id_lote' => $loteId]);
            if (!$checkCasa->fetch()) {
                $stmtCasa->execute([
                    ':numero'    => $numeroCasa,
                    ':id_pessoa' => $pessoaId,
                    ':id_lote'   => $loteId,
                ]);
            }
        }
    }

    // 3. Insere veículo se enviado
    if ($veiculo !== null) {
        $modelo    = trim((string) ($veiculo['modelo'] ?? ''));
        $cor       = trim((string) ($veiculo['cor'] ?? ''));
        $tipoPlaca = trim((string) ($veiculo['tipo_placa'] ?? ''));
        $numPlaca  = strtoupper(trim((string) ($veiculo['numero_placa'] ?? '')));

        if ($modelo === '' || $cor === '' || $tipoPlaca === '' || $numPlaca === '') {
            throw new RuntimeException('Preencha todos os campos do veículo.');
        }

        $stmtVeiculo = $pdo->prepare('
            INSERT INTO veiculos (modelo, cor, tipo_placa, numero_placa, id_proprietario)
            VALUES (:modelo, :cor, :tipo_placa, :numero_placa, :id_proprietario)
        ');
        $stmtVeiculo->execute([
            ':modelo'          => $modelo,
            ':cor'             => $cor,
            ':tipo_placa'      => $tipoPlaca,
            ':numero_placa'    => $numPlaca,
            ':id_proprietario' => $pessoaId,
        ]);
    }

    $pdo->commit();

    http_response_code(201);
    echo json_encode([
        'ok'       => true,
        'mensagem' => 'Cadastro salvo com sucesso!',
        'id'       => $pessoaId,
    ]);
} catch (RuntimeException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => $e->getMessage()]);
} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
        http_response_code(409);
        echo json_encode(['ok' => false, 'mensagem' => 'Documento ou placa já cadastrado.']);
        exit;
    }
    error_log('Erro no Create de pessoa: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro interno ao salvar no banco: ' . $e->getMessage()]);
}