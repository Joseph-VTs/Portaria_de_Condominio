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
    <title>Reservas do Salão — Portaria</title>
    <link rel="stylesheet" href="../css/style.css">
    <link rel="stylesheet" href="../css/viewPages.css">
</head>
<body>
    <header>
        <a href="inicio.php">Início</a>
        <?php if (temPermissao('paginas', 'pessoas.php', $usuario)): ?>
            <a href="pessoas.php">Pessoas</a>
        <?php endif; ?>
        <?php if (temPermissao('paginas', 'patio.php', $usuario)): ?>
            <a href="patio.php">Pátio</a>
        <?php endif; ?>
        <a href="../../api/logout.php">Sair</a>
    </header>

    <section class="salao-section">
        <div class="salao-fluxo-vertical">
            <!-- Bloco Superior: Pesquisa/Filtro de Morador + Formulário de Reserva -->
            <form id="formReservaSalao" class="salao-form" autocomplete="off">
                <fieldset>
                    <legend>Reservar Salão</legend>

                    <div class="salao-topo-filtros">
                        <div class="salao-campo">
                            <label for="inputBuscaMoradorReserva">Pesquisar Morador</label>
                            <input
                                type="text"
                                id="inputBuscaMoradorReserva"
                                placeholder="Nome, rua, bloco ou lote..."
                                maxlength="80"
                            >
                        </div>

                        <div class="salao-campo">
                            <label for="filtroTipoMoradorReserva">Filtrar por Tipo</label>
                            <select id="filtroTipoMoradorReserva">
                                <option value="">Todos os tipos</option>
                            </select>
                        </div>
                    </div>

                    <div class="salao-campos-grid">
                        <div class="salao-campo salao-campo-destaque">
                            <label for="selectMoradorReserva">Morador / Responsável</label>
                            <select id="selectMoradorReserva" name="id_pessoa" required>
                                <option value="">Carregando moradores...</option>
                            </select>
                            <small id="resumoMoradorSelecionado" class="salao-resumo-morador"></small>
                        </div>

                        <div class="salao-campo">
                            <label for="inputDataReserva">Data da Reserva</label>
                            <input
                                type="date"
                                id="inputDataReserva"
                                name="data_reserva"
                                min="<?= date('Y-m-d') ?>"
                                required
                            >
                        </div>

                        <div class="salao-campo">
                            <label for="inputHoraInicio">Hora Início</label>
                            <input
                                type="time"
                                id="inputHoraInicio"
                                name="hora_inicio"
                                required
                            >
                        </div>

                        <div class="salao-campo">
                            <label for="inputHoraFim">Hora Fim</label>
                            <input
                                type="time"
                                id="inputHoraFim"
                                name="hora_fim"
                                required
                            >
                        </div>

                        <div class="salao-campo salao-campo-obs">
                            <label for="inputObsReserva">Observação (opcional)</label>
                            <input
                                type="text"
                                id="inputObsReserva"
                                name="observacao"
                                placeholder="Ex.: Aniversário, 30 convidados..."
                                maxlength="255"
                            >
                        </div>
                    </div>

                    <div class="salao-acoes-form">
                        <button type="submit" id="btnSalvarReserva">Confirmar Reserva</button>
                    </div>
                </fieldset>
            </form>

            <!-- Detalhes ao clicar em uma data com reserva -->
            <div id="detalheReservaSalao" class="salao-detalhe-card escondido"></div>

            <!-- Bloco Inferior: Calendário Grande em Largura Total -->
            <div class="calendario-card">
                <div class="calendario-topo">
                    <button type="button" id="btnMesAnterior" class="calendario-nav-btn">&larr; Anterior</button>
                    <h2 id="tituloMesCalendario">Carregando...</h2>
                    <button type="button" id="btnMesProximo" class="calendario-nav-btn">Próximo &rarr;</button>
                </div>

                <div class="calendario-semana">
                    <div>Dom</div>
                    <div>Seg</div>
                    <div>Ter</div>
                    <div>Qua</div>
                    <div>Qui</div>
                    <div>Sex</div>
                    <div>Sáb</div>
                </div>

                <div id="gradeDiasCalendario" class="calendario-dias"></div>

                <div class="calendario-legenda">
                    <span class="legenda-item">
                        <span class="legenda-cor" style="background: #ffffff;"></span> Livre
                    </span>
                    <span class="legenda-item">
                        <span class="legenda-cor" style="background: #e2e8f0;"></span> Reservado (clique para ver)
                    </span>
                    <span class="legenda-item">
                        <span class="legenda-cor" style="background: #ecfdf5; border-color: var(--accent);"></span> Data selecionada
                    </span>
                </div>
            </div>
        </div>
    </section>

    <script type="module" src="../js/reservas_salao.js"></script>
</body>
</html>