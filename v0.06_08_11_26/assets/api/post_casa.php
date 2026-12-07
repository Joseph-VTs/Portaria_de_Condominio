<?php
    header('Content-Type: application/json');
    require_once('../../config.php');

    $dados = json_decode(file_get_contents('php://input'), true);

    if(
        !empty($dados['rua_id']) &&
        !empty($dados['numero_casa'])
    ){
        try{
            $sql = 'INSERT INTO casas(id_rua, n_casa) VALUES(?, ?)';
            $stmt = $pdo->prepare($sql);

            $sucesso = $stmt->execute([
                $dados['rua_id'],
                $dados['numero_casa']
            ]);
            echo json_encode(['sucesso' => $sucesso]);

        } catch(PDOException $erro){
            echo json_encode(['sucesso' => false, 'mensagem' => $erro->getMessage()]);
        }
    } else{
        echo json_encode(['sucesso' => false, 'mensagem' => 'Erro else post_casa']);
    }
?>