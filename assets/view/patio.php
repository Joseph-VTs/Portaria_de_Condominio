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
    <title>Pátio — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="inicio.php">Início</a>
        <a href="visitantes.php">Registrar Acessos</a>
    </header>

    <section>
        <form id="formFiltroPatio" autocomplete="off" onsubmit="return false;">
            <fieldset>
                <legend>Filtros do Pátio</legend>

                <div>
                    <div>
                        <label for="selectTipoPatio">Tipo</label>
                        <select id="selectTipoPatio">
                            <option value="">Todos</option>
                            <option value="Visita">Visita</option>
                            <option value="Frequente">Frequente</option>
                            <option value="Entregador">Entregador</option>
                        </select>
                    </div>

                    <div>
                        <label for="selectRuaPatio">Rua</label>
                        <select id="selectRuaPatio">
                            <option value="">Todas as Ruas</option>
                        </select>
                    </div>

                    <div>
                        <label for="inputBuscaPatio">Buscar</label>
                        <input type="text" id="inputBuscaPatio" placeholder="Nome, placa, destino ou OBS...">
                    </div>

                    <div>
                        <button type="button" id="btnAtualizarPatio">Atualizar</button>
                    </div>
                </div>
            </fieldset>
        </form>
    </section>

    <section>
        <div id="listaCardsPatio" class="patio-grid">
            <p class="patio-vazio">Carregando registros do pátio...</p>
        </div>
    </section>

    <script type="module" src="../js/patio.js"></script>
</body>
</html>