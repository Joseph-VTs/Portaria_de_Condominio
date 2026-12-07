<?php
    header('Content-Type: application/json');
    require_once('../../config.php');

    $dados = json_decode(file_get_contents('php://input'), true);

    if(
        !empty($dados['nome_rua'])
    ){
        try{
            $sql = 'INSERT INTO ruas(nome) VALUES(?)';
            $stmt = $pdo->prepare($sql);

            $sucesso = $stmt->execute([
                $dados['nome_rua']
            ]);
            echo json_encode(['sucesso' => $sucesso]);

        } catch(PDOException $erro){
            echo json_encode(['sucesso' => false, 'mensagem' => $erro->getMessage()]);
        }
    } else{
        echo json_encode(['sucesso' => false, 'mensagem' => 'Erro else no post_rua']);
    }
?>