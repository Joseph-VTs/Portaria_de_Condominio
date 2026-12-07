<?php
    $host = 'localhost';
    $user = 'root';
    $pass = '';
    $dbname = 'sistema_portaria_v006';

    try{
        $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $user, $pass);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    } catch(PDOException $erro){
        header("Content-Type: application/json");
        echo json_encode([
            'sucesso' => false,
            'mensagem' => 'Erro na conexão com o Banco de Dados' . $erro->getMessage()
        ]);
        exit;
    }
?>