<?php
    header('Content-Type: application/json');
    require_once('../../config.php');

    try{
        $sql = 'SELECT id, nome FROM ruas ORDER BY nome ASC';
        $stmt = $pdo->prepare($sql);
        $stmt->execute();
        $ruas = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(['sucesso' => true, 'dados' => $ruas]);
    } catch(PDOException $erro){
        echo json_encode(['sucesso' => false, 'mensagem' => $erro->getMessage()]);
    }
?>