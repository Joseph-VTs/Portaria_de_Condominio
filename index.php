<?php
declare(strict_types=1);
require_once __DIR__ . '/config/auth.php';

$usuario = usuarioLogado();

if (!$usuario) {
    header('Location: assets/view/login.php');
    exit;
}

if ($usuario['perfil'] === 'morador') {
    header('Location: assets/view/morador_visitas.php');
    exit;
}

header('Location: assets/view/patio.php');
exit;
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Portaria de Condomínio — V0.06</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body>
    <header>
        <?php if (ehSindicoAdm($usuario)): ?>
            <a href="usuarios.php">Usuários</a>
        <?php endif; ?>
        <a href="../../api/logout.php">Sair</a>
        <a href="assets/view/visitantes.php">Registrar Acessos</a>
        <!-- <a href="assets/view/registro_acessos.php">Registrar Acessos</a> -->
        <!-- <a href="assets/view/visitantes.php">Visitantes</a> -->
        <a href="assets/view/cadastro.php">Novo Cadastro</a>
        <a href="assets/view/patio.php">Pátio</a>
    </header>
</body>
</html>


sindico = Admin@1234