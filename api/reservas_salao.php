<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../config/auth.php';

$usuario = exigirLoginApi();
$metodo = $_SERVER['REQUEST_METHOD'];
$perfil = (string) ($usuario['perfil'] ?? '');
$podeGerenciarTudo = in_array($perfil, ['desenvolvedor', 'sindico_adm'], true);

function normalizarHora(string $hora): ?string
{
    $hora = trim($hora);
    if (preg_match('/^([01]\d|2[0-3]):([0-5]\d)$/', $hora, $m)) {
        return $m[1] . ':' . $m[2] . ':00';
    }
    if (preg_match('/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/', $hora, $m)) {
        return $m[1] . ':' . $m[2] . ':' . $m[3];
    }
    return null;
}

try {
    if ($metodo === 'GET') {
        $mesParam = trim((string) ($_GET['mes'] ?? date('Y-m')));
        if (!preg_match('/^\d{4}-\d{2}$/', $mesParam)) {
            $mesParam = date('Y-m');
        }

        $inicioMes = $mesParam . '-01';
        $fimMes = date('Y-m-t', strtotime($inicioMes));

        $stmtPessoas = $pdo->query("
            SELECT
                p.id,
                p.nome_completo,
                p.tipo,
                MIN(l.id) AS id_lote_principal,
                GROUP_CONCAT(
                    DISTINCT CONCAT(r.nome, ' - Bloco ', l.bloco, ' Lote ', l.numero_lote)
                    ORDER BY r.nome, l.bloco, l.numero_lote
                    SEPARATOR ' | '
                ) AS unidades
            FROM pessoas p
            INNER JOIN lotes l ON l.id_proprietario = p.id
                OR EXISTS (
                    SELECT 1 FROM casas c2 WHERE c2.id_lote = l.id AND c2.id_pessoa = p.id
                )
            INNER JOIN ruas r ON r.id = l.id_rua
            WHERE p.bloqueado = 0
            GROUP BY p.id, p.nome_completo, p.tipo
            ORDER BY p.nome_completo ASC
        ");
        $moradores = $stmtPessoas->fetchAll();

        $stmtReservas = $pdo->prepare("
            SELECT
                rs.id,
                rs.id_pessoa,
                rs.id_lote,
                rs.data_reserva,
                rs.hora_inicio,
                rs.hora_fim,
                rs.observacao,
                rs.criado_em,
                p.nome_completo,
                p.tipo AS tipo_pessoa,
                p.tipo_documento,
                p.numero_documento,
                r.nome AS nome_rua,
                l.bloco,
                l.numero_lote,
                CAST(NULL AS CHAR(80)) AS registrado_por
            FROM reservas_salao rs
            INNER JOIN pessoas p ON p.id = rs.id_pessoa
            LEFT JOIN lotes l ON l.id = rs.id_lote
            LEFT JOIN ruas r ON r.id = l.id_rua
            WHERE rs.data_reserva BETWEEN :inicio AND :fim
            ORDER BY rs.data_reserva ASC, rs.hora_inicio ASC, rs.id ASC
        ");
        $stmtReservas->execute([
            ':inicio' => $inicioMes,
            ':fim'    => $fimMes,
        ]);

        $reservas = [];
        foreach ($stmtReservas->fetchAll() as $row) {
            $item = [
                'id'             => (int) $row['id'],
                'id_pessoa'      => (int) $row['id_pessoa'],
                'id_lote'        => $row['id_lote'] !== null ? (int) $row['id_lote'] : null,
                'data_reserva'   => (string) $row['data_reserva'],
                'hora_inicio'    => substr((string) $row['hora_inicio'], 0, 5),
                'hora_fim'       => substr((string) $row['hora_fim'], 0, 5),
                'observacao'     => (string) ($row['observacao'] ?? ''),
                'criado_em'      => (string) $row['criado_em'],
                'nome_completo'  => (string) $row['nome_completo'],
                'tipo_pessoa'    => (string) $row['tipo_pessoa'],
                'nome_rua'       => (string) ($row['nome_rua'] ?? ''),
                'bloco'          => (string) ($row['bloco'] ?? ''),
                'numero_lote'    => (string) ($row['numero_lote'] ?? ''),
                'registrado_por' => (string) ($row['registrado_por'] ?? ''),
            ];

            if ($podeGerenciarTudo) {
                $item['tipo_documento']   = (string) ($row['tipo_documento'] ?? '');
                $item['numero_documento'] = (string) ($row['numero_documento'] ?? '');
            } else {
                $item['tipo_documento']   = null;
                $item['numero_documento'] = null;
            }

            $reservas[] = $item;
        }

        echo json_encode([
            'ok'                  => true,
            'mes'                 => $mesParam,
            'hoje'                => date('Y-m-d'),
            'pode_gerenciar_tudo' => $podeGerenciarTudo,
            'moradores'           => $moradores,
            'reservas'            => $reservas,
        ]);
        exit;
    }

    if ($metodo === 'POST') {
        $dados = json_decode(file_get_contents('php://input'), true);
        if (!is_array($dados)) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'mensagem' => 'JSON inválido.']);
            exit;
        }

        $idPessoa    = (int) ($dados['id_pessoa'] ?? 0);
        $dataReserva = trim((string) ($dados['data_reserva'] ?? ''));
        $horaInicio  = normalizarHora((string) ($dados['hora_inicio'] ?? ''));
        $horaFim     = normalizarHora((string) ($dados['hora_fim'] ?? ''));
        $observacao  = trim((string) ($dados['observacao'] ?? ''));

        if ($idPessoa <= 0 || !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dataReserva)) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Selecione um morador e uma data válida.']);
            exit;
        }

        if ($horaInicio === null || $horaFim === null) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Informe horário inicial e final válidos.']);
            exit;
        }

        if ($horaFim <= $horaInicio) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'O horário final deve ser maior que o horário inicial.']);
            exit;
        }

        if ($dataReserva < date('Y-m-d')) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Não é permitido reservar datas passadas.']);
            exit;
        }

        if (mb_strlen($observacao) > 255) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'A observação deve ter no máximo 255 caracteres.']);
            exit;
        }

        $stmtPessoa = $pdo->prepare("
            SELECT
                p.id,
                p.bloqueado,
                MIN(l.id) AS id_lote
            FROM pessoas p
            INNER JOIN lotes l ON l.id_proprietario = p.id
                OR EXISTS (
                    SELECT 1 FROM casas c2 WHERE c2.id_lote = l.id AND c2.id_pessoa = p.id
                )
            WHERE p.id = :id
            GROUP BY p.id, p.bloqueado
            LIMIT 1
        ");
        $stmtPessoa->execute([':id' => $idPessoa]);
        $pessoa = $stmtPessoa->fetch();

        if (!$pessoa) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'Apenas moradores/proprietários vinculados ao condomínio podem reservar.']);
            exit;
        }

        if ((int) $pessoa['bloqueado'] === 1) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'mensagem' => 'Esta pessoa está bloqueada e não pode fazer reservas.']);
            exit;
        }

        // Verifica conflito de horário no mesmo dia
        $stmtConflito = $pdo->prepare("
            SELECT id, hora_inicio, hora_fim
            FROM reservas_salao
            WHERE data_reserva = :data_reserva
              AND :hora_inicio < hora_fim
              AND :hora_fim > hora_inicio
            LIMIT 1
        ");
        $stmtConflito->execute([
            ':data_reserva' => $dataReserva,
            ':hora_inicio'  => $horaInicio,
            ':hora_fim'     => $horaFim,
        ]);

        if ($stmtConflito->fetch()) {
            http_response_code(409);
            echo json_encode(['ok' => false, 'mensagem' => 'Já existe uma reserva nesse intervalo de horário nesta data.']);
            exit;
        }

        $stmtInsert = $pdo->prepare("
            INSERT INTO reservas_salao (id_pessoa, id_lote, data_reserva, hora_inicio, hora_fim, observacao, criado_por)
            VALUES (:id_pessoa, :id_lote, :data_reserva, :hora_inicio, :hora_fim, :observacao, :criado_por)
        ");
        $stmtInsert->execute([
            ':id_pessoa'    => $idPessoa,
            ':id_lote'      => (int) $pessoa['id_lote'],
            ':data_reserva' => $dataReserva,
            ':hora_inicio'  => $horaInicio,
            ':hora_fim'     => $horaFim,
            ':observacao'   => $observacao !== '' ? $observacao : null,
            ':criado_por'   => (int) ($usuario['id'] ?? 0) ?: null,
        ]);

        http_response_code(201);
        echo json_encode([
            'ok'       => true,
            'mensagem' => 'Reserva do salão confirmada com sucesso!',
            'id'       => (int) $pdo->lastInsertId(),
        ]);
        exit;
    }

    if ($metodo === 'DELETE') {
        if (!$podeGerenciarTudo) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'mensagem' => 'Apenas desenvolvedor ou síndico podem cancelar reservas.']);
            exit;
        }

        $dados = json_decode(file_get_contents('php://input'), true);
        $idReserva = (int) ($dados['id'] ?? 0);

        if ($idReserva <= 0) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'mensagem' => 'ID da reserva inválido.']);
            exit;
        }

        $stmtDel = $pdo->prepare('DELETE FROM reservas_salao WHERE id = :id');
        $stmtDel->execute([':id' => $idReserva]);

        echo json_encode([
            'ok'       => true,
            'mensagem' => 'Reserva cancelada e horário liberado.',
        ]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['ok' => false, 'mensagem' => 'Método não permitido.']);
} catch (Throwable $e) {
    error_log('Erro em reservas_salao.php: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode([
        'ok'       => false,
        'mensagem' => 'Erro interno ao processar reserva do salão: ' . $e->getMessage(),
    ]);
}