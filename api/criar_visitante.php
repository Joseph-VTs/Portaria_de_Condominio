<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
// $usuario = exigirLoginApi();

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

$tiposPermitidos = ['Frequente', 'Visita', 'Entregador'];
$documentosPermitidos = ['CPF', 'RG', 'CNH'];
$tiposPlacaPermitidos = ['Mercosul', 'Antiga'];

$nome = trim((string) ($dados['nome'] ?? ''));
$tipoRecebido = trim((string) ($dados['tipo'] ?? 'Visita'));
$tipo = in_array($tipoRecebido, $tiposPermitidos, true) ? $tipoRecebido : 'Visita';

$tipoDocRecebido = trim((string) ($dados['tipo_documento'] ?? 'CPF'));
$tipoDocumento = in_array($tipoDocRecebido, $documentosPermitidos, true) ? $tipoDocRecebido : 'CPF';

$numeroDocumento = preg_replace('/\D/', '', (string) ($dados['numero_documento'] ?? ''));
$idLoteDestino = isset($dados['id_lote_destino']) ? (int) $dados['id_lote_destino'] : 0;
$obs = trim((string) ($dados['obs'] ?? ''));
$veiculo = is_array($dados['veiculo'] ?? null) ? $dados['veiculo'] : null;

if ($nome === '' || $numeroDocumento === '' || $idLoteDestino <= 0) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'mensagem' => 'Preencha nome, documento e destino.']);
    exit;
}

try {
    $pdo->beginTransaction();

    // Verifica se o visitante está bloqueado ou já existe pelo documento
    $stmtBuscaVis = $pdo->prepare('
        SELECT id, bloqueado
        FROM visitantes
        WHERE numero_documento = :doc
        LIMIT 1
    ');
    $stmtBuscaVis->execute([':doc' => $numeroDocumento]);
    $visitanteExistente = $stmtBuscaVis->fetch();

    if ($visitanteExistente) {
        if ((int) ($visitanteExistente['bloqueado'] ?? 0) === 1) {
            throw new RuntimeException('Acesso bloqueado para este visitante.');
        }

        $idVisitante = (int) $visitanteExistente['id'];
        $stmtUpdVis = $pdo->prepare('
            UPDATE visitantes
            SET primeiro_nome = :nome, tipo = :tipo, tipo_documento = :tipo_doc
            WHERE id = :id
        ');
        $stmtUpdVis->execute([
            ':nome'     => $nome,
            ':tipo'     => $tipo,
            ':tipo_doc' => $tipoDocumento,
            ':id'       => $idVisitante,
        ]);
    } else {
        $stmtInsVis = $pdo->prepare('
            INSERT INTO visitantes (tipo, primeiro_nome, tipo_documento, numero_documento, bloqueado)
            VALUES (:tipo, :nome, :tipo_doc, :doc, 0)
        ');
        $stmtInsVis->execute([
            ':tipo'     => $tipo,
            ':nome'     => $nome,
            ':tipo_doc' => $tipoDocumento,
            ':doc'      => $numeroDocumento,
        ]);
        $idVisitante = (int) $pdo->lastInsertId();
    }

    // Veículo do visitante (opcional)
    $idVeiculoVisitante = null;
    if ($veiculo !== null) {
        $modelo = trim((string) ($veiculo['modelo'] ?? ''));
        $cor = trim((string) ($veiculo['cor'] ?? ''));
        $tipoPlacaRecebido = trim((string) ($veiculo['tipo_placa'] ?? 'Mercosul'));
        $tipoPlaca = in_array($tipoPlacaRecebido, $tiposPlacaPermitidos, true) ? $tipoPlacaRecebido : 'Mercosul';
        $numeroPlaca = strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) ($veiculo['numero_placa'] ?? '')));

        if ($modelo !== '' || $cor !== '' || $numeroPlaca !== '') {
            if ($modelo === '' || $cor === '' || $numeroPlaca === '') {
                throw new RuntimeException('Para registrar veículo, informe modelo, cor e placa.');
            }

            $stmtBuscaVeic = $pdo->prepare('
                SELECT id
                FROM veiculos_visitantes
                WHERE numero_placa = :placa
                LIMIT 1
            ');
            $stmtBuscaVeic->execute([':placa' => $numeroPlaca]);
            $veicExistente = $stmtBuscaVeic->fetch();

            if ($veicExistente) {
                $idVeiculoVisitante = (int) $veicExistente['id'];
                $stmtUpdVeic = $pdo->prepare('
                    UPDATE veiculos_visitantes
                    SET modelo = :modelo, cor = :cor, tipo_placa = :tipo_placa, id_visitantes = :id_vis
                    WHERE id = :id
                ');
                $stmtUpdVeic->execute([
                    ':modelo'     => $modelo,
                    ':cor'        => $cor,
                    ':tipo_placa' => $tipoPlaca,
                    ':id_vis'     => $idVisitante,
                    ':id'         => $idVeiculoVisitante,
                ]);
            } else {
                $stmtInsVeic = $pdo->prepare('
                    INSERT INTO veiculos_visitantes (modelo, cor, tipo_placa, numero_placa, id_visitantes)
                    VALUES (:modelo, :cor, :tipo_placa, :placa, :id_vis)
                ');
                $stmtInsVeic->execute([
                    ':modelo'     => $modelo,
                    ':cor'        => $cor,
                    ':tipo_placa' => $tipoPlaca,
                    ':placa'      => $numeroPlaca,
                    ':id_vis'     => $idVisitante,
                ]);
                $idVeiculoVisitante = (int) $pdo->lastInsertId();
            }
        }
    }

    // Registra entrada em movimentacoes_visitantes
    $stmtMov = $pdo->prepare('
        INSERT INTO movimentacoes_visitantes
            (entrada_em, saida_em, id_lote_destino, obs, id_veiculo_visitante)
        VALUES
            (NOW(), NULL, :id_lote, :obs, :id_veiculo)
    ');
    $stmtMov->execute([
        ':id_lote'    => $idLoteDestino,
        ':obs'        => $obs !== '' ? $obs : null,
        ':id_veiculo' => $idVeiculoVisitante,
    ]);

    $pdo->commit();

    echo json_encode([
        'ok'       => true,
        'mensagem' => 'Entrada de visitante registrada com sucesso!',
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
    error_log('Erro ao salvar visitante: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensagem' => 'Erro ao registrar visitante no banco.']);
}