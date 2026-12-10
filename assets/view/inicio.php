<?php
declare(strict_types=1);
require_once __DIR__ . '/../../config/auth.php';

$usuario = exigirLoginPagina();

$gruposMenu = [
    'Operação & Acessos' => [
        ['arquivo' => 'patio.php', 'titulo' => 'Pátio', 'desc' => 'Veículos e visitantes no condomínio'],
        ['arquivo' => 'visitantes.php', 'titulo' => 'Registrar Acessos', 'desc' => 'Entrada e saída de visitantes'],
        ['arquivo' => 'liberacoes.php', 'titulo' => 'Liberações', 'desc' => 'Acessos pré-autorizados'],
        ['arquivo' => 'movimentacao_moradores.php', 'titulo' => 'Acesso de Moradores', 'desc' => 'Registro de moradores e veículos'],
        ['arquivo' => 'reservas_salao.php', 'titulo' => 'Reservas do Salão', 'desc' => 'Calendário e agendamento do salão de festas'],
    ],
    'Cadastros' => [
        ['arquivo' => 'cadastro.php', 'titulo' => 'Novo Cadastro', 'desc' => 'Proprietários, moradores e aluguel'],
        ['arquivo' => 'pessoas.php', 'titulo' => 'Pessoas', 'desc' => 'Consulta e gestão de moradores'],
        // ['arquivo' => 'veiculos.php', 'titulo' => 'Veículos', 'desc' => 'Placas e veículos cadastrados'],
        ['arquivo' => 'estrutura.php', 'titulo' => 'Ruas, Lotes e Casas', 'desc' => 'Mapa e unidades do condomínio'],
    ],
    'Consultas & Relatórios' => [
        ['arquivo' => 'visitantes_historico.php', 'titulo' => 'Histórico de Visitas', 'desc' => 'Saídas registradas de visitantes, entregadores e prestadores'],
        ['arquivo' => 'historico.php', 'titulo' => 'Histórico de Acessos', 'desc' => 'Entradas e saídas anteriores'],
        ['arquivo' => 'ocorrencias.php', 'titulo' => 'Ocorrências', 'desc' => 'Registros e observações da portaria'],
    ],
    'Administração' => [
        ['arquivo' => 'usuarios.php', 'titulo' => 'Usuários', 'desc' => 'Equipe e perfis de acesso'],
        ['arquivo' => 'configuracoes.php', 'titulo' => 'Configurações', 'desc' => 'Parâmetros e avisos'],
    ],
];
?>
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Portaria de Condomínio — Início</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header
        style="
            display: flex;
            justify-content: space-between;
        "
    >
        <a href="#">⚙</a>
        <div>
            <p style="color: darkgrey"><b style="color: whitesmoke">Nome:</b> <?= htmlspecialchars($usuario['nome'], ENT_QUOTES, 'UTF-8') ?></p>
            <p style="color: darkgrey"><b style="color: whitesmoke">Usuário:</b> <?= htmlspecialchars($usuario['login'], ENT_QUOTES, 'UTF-8') ?></p>
        </div>
        <a href="../../api/logout.php">Sair</a>
    </header>

    <section class="inicio-painel">
        <?php foreach ($gruposMenu as $nomeGrupo => $itens): ?>
            <?php
            $itensPermitidos = array_values(array_filter(
                $itens,
                fn(array $item): bool => temPermissao('paginas', $item['arquivo'], $usuario)
            ));
            if ($itensPermitidos === []) {
                continue;
            }
            ?>
            <div class="grupo-menu">
                <h2><?= htmlspecialchars($nomeGrupo, ENT_QUOTES, 'UTF-8') ?></h2>
                <div class="grade-menu">
                    <?php foreach ($itensPermitidos as $item): ?>
                        <a class="card-menu" href="<?= htmlspecialchars($item['arquivo'], ENT_QUOTES, 'UTF-8') ?>">
                            <strong><?= htmlspecialchars($item['titulo'], ENT_QUOTES, 'UTF-8') ?></strong>
                            <span><?= htmlspecialchars($item['desc'], ENT_QUOTES, 'UTF-8') ?></span>
                        </a>
                    <?php endforeach; ?>
                </div>
            </div>
        <?php endforeach; ?>
    </section>
</body>
</html>