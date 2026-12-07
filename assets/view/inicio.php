<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';

$usuario = exigirLoginPagina();
?>

<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Portaria de Condomínio — V0.06</title>
    <link rel="stylesheet" href="../css/style.css">
</head>
<body>
    <header>
        <?php if (temPermissao('paginas', 'patio.php', $usuario)): ?>
            <a href="patio.php">Pátio</a>
        <?php endif; ?>

        <?php if (temPermissao('paginas', 'visitantes.php', $usuario)): ?>
            <a href="visitantes.php">Registrar Acessos</a>
        <?php endif; ?>

        <?php if (temPermissao('paginas', 'usuarios.php', $usuario)): ?>
            <a href="usuarios.php">Usuários</a>
        <?php endif; ?>
    </header>
</body>
</html>