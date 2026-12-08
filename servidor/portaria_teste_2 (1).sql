-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Tempo de geração: 09/12/2026 às 00:31
-- Versão do servidor: 10.4.32-MariaDB
-- Versão do PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Banco de dados: `portaria_teste_2`
--

-- --------------------------------------------------------

--
-- Estrutura para tabela `casas`
--

CREATE TABLE `casas` (
  `id` int(11) NOT NULL,
  `numero` varchar(45) NOT NULL,
  `id_pessoa` int(11) NOT NULL,
  `id_lote` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `casas`
--

INSERT INTO `casas` (`id`, `numero`, `id_pessoa`, `id_lote`) VALUES
(1, '40', 1, 1),
(2, '30', 2, 2),
(3, '30', 3, 2),
(4, '30', 4, 2),
(5, '310', 5, 3),
(6, '185', 6, 4),
(7, '185', 7, 4),
(8, '10', 8, 5),
(9, '11', 9, 6),
(10, '12', 10, 7),
(11, '13', 15, 8),
(12, '13', 15, 9),
(13, '0100', 15, 10);

-- --------------------------------------------------------

--
-- Estrutura para tabela `lotes`
--

CREATE TABLE `lotes` (
  `id` int(11) NOT NULL,
  `bloco` char(1) NOT NULL,
  `numero_lote` int(11) NOT NULL,
  `id_proprietario` int(11) NOT NULL,
  `id_rua` int(11) NOT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `lotes`
--

INSERT INTO `lotes` (`id`, `bloco`, `numero_lote`, `id_proprietario`, `id_rua`, `criado_em`) VALUES
(1, 'D', 3, 1, 1, '2026-12-06 16:16:36'),
(2, 'A', 2, 2, 3, '2026-12-06 16:19:25'),
(3, 'A', 30, 5, 3, '2026-12-06 16:33:24'),
(4, 'F', 7, 6, 3, '2026-12-06 17:08:04'),
(5, 'A', 1, 8, 3, '2026-12-08 17:21:21'),
(6, 'A', 2, 9, 3, '2026-12-08 17:22:27'),
(7, 'A', 3, 10, 3, '2026-12-08 17:28:57'),
(8, 'A', 4, 15, 3, '2026-12-08 18:23:09'),
(9, 'A', 4, 15, 6, '2026-12-08 18:23:09'),
(10, 'A', 1, 15, 2, '2026-12-08 18:23:09');

-- --------------------------------------------------------

--
-- Estrutura para tabela `movimentacoes_moradores`
--

CREATE TABLE `movimentacoes_moradores` (
  `id` int(11) NOT NULL,
  `entrada_em` datetime NOT NULL DEFAULT current_timestamp(),
  `saida_em` datetime DEFAULT NULL,
  `id_veiculo` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estrutura para tabela `movimentacoes_visitantes`
--

CREATE TABLE `movimentacoes_visitantes` (
  `id` int(11) NOT NULL,
  `entrada_em` datetime NOT NULL DEFAULT current_timestamp(),
  `saida_em` datetime DEFAULT NULL,
  `id_lote_destino` int(11) NOT NULL,
  `obs` varchar(250) DEFAULT NULL,
  `id_veiculo_visitante` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `movimentacoes_visitantes`
--

INSERT INTO `movimentacoes_visitantes` (`id`, `entrada_em`, `saida_em`, `id_lote_destino`, `obs`, `id_veiculo_visitante`) VALUES
(1, '2026-12-06 16:30:20', '2026-12-06 16:58:37', 2, 'Visitar Parente', 1),
(2, '2026-12-06 16:40:39', NULL, 2, 'Entrega de Pizza', 2),
(3, '2026-12-06 17:23:47', NULL, 4, 'Visitar Paremnte', 3),
(4, '2026-12-07 10:06:00', '2026-12-07 10:23:32', 4, 'Visitar Parente', 4);

-- --------------------------------------------------------

--
-- Estrutura para tabela `pessoas`
--

CREATE TABLE `pessoas` (
  `id` int(11) NOT NULL,
  `tipo` enum('Proprietário','Morador','Aluguel') NOT NULL,
  `nome_completo` varchar(250) NOT NULL,
  `tipo_documento` enum('CPF','RG','CNH') NOT NULL,
  `numero_documento` varchar(20) NOT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `bloqueado` tinyint(4) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `pessoas`
--

INSERT INTO `pessoas` (`id`, `tipo`, `nome_completo`, `tipo_documento`, `numero_documento`, `criado_em`, `bloqueado`) VALUES
(1, 'Proprietário', 'Adolfo Alencar', 'CPF', '00100100101', '2026-12-06 16:16:36', 0),
(2, 'Proprietário', 'Claudemir Cardoso', 'CPF', '00100100102', '2026-12-06 16:19:25', 0),
(3, 'Aluguel', 'Yasmin', 'CPF', '00100100103', '2026-12-06 16:24:07', 0),
(4, 'Morador', 'Bruno', 'CPF', '00100100104', '2026-12-06 16:27:32', 1),
(5, 'Proprietário', 'Amaro Schinoff', 'CPF', '00100100105', '2026-12-06 16:33:24', 0),
(6, 'Proprietário', 'Lisandro', 'CPF', '00100100106', '2026-12-06 17:08:04', 0),
(7, 'Morador', 'Alessandra', 'CPF', '00100100108', '2026-12-06 17:10:38', 0),
(8, 'Proprietário', 'Proprietário Teste 1', 'CPF', '00100100110', '2026-12-08 17:21:21', 0),
(9, 'Proprietário', 'Proprietário Teste 2', 'CPF', '00100100111', '2026-12-08 17:22:27', 1),
(10, 'Proprietário', 'Proprietário Teste 3', 'CPF', '00100100112', '2026-12-08 17:28:57', 0),
(11, 'Morador', 'Morador com Proprietário Teste 1', 'CPF', '00100100115', '2026-12-08 18:02:33', 0),
(12, 'Morador', 'Morador com Proprietário Teste 2', 'CPF', '00100100116', '2026-12-08 18:04:17', 0),
(13, 'Aluguel', 'Morador com Aluguel Teste 1', 'CPF', '00100100117', '2026-12-08 18:04:44', 0),
(15, 'Proprietário', 'Proprietário Teste 4', 'CPF', '00100100118', '2026-12-08 18:23:09', 0),
(16, 'Morador', 'Morador com Proprietario 5', 'CPF', '00100100119', '2026-12-08 18:25:17', 1);

-- --------------------------------------------------------

--
-- Estrutura para tabela `reservas_salao`
--

CREATE TABLE `reservas_salao` (
  `id` int(11) NOT NULL,
  `id_pessoa` int(11) NOT NULL,
  `id_lote` int(11) DEFAULT NULL,
  `data_reserva` date NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fim` time NOT NULL,
  `observacao` varchar(255) DEFAULT NULL,
  `criado_por` int(11) DEFAULT NULL,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `reservas_salao`
--

INSERT INTO `reservas_salao` (`id`, `id_pessoa`, `id_lote`, `data_reserva`, `hora_inicio`, `hora_fim`, `observacao`, `criado_por`, `criado_em`) VALUES
(2, 15, 8, '2026-12-23', '00:00:00', '00:00:00', 'Aniversário', 1, '2026-12-08 20:22:12'),
(3, 1, 1, '2026-12-10', '10:15:00', '12:00:00', 'aniver', 1, '2026-12-08 20:27:30'),
(4, 1, 1, '2026-12-10', '13:00:00', '17:00:00', 'aniver', 1, '2026-12-08 20:27:47'),
(5, 1, 1, '2026-12-10', '17:00:00', '22:00:00', 'aniver', 1, '2026-12-08 20:28:03');

-- --------------------------------------------------------

--
-- Estrutura para tabela `ruas`
--

CREATE TABLE `ruas` (
  `id` int(11) NOT NULL,
  `nome` varchar(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `ruas`
--

INSERT INTO `ruas` (`id`, `nome`) VALUES
(3, 'Av. Bela Vista'),
(6, 'Av. Descanso'),
(1, 'Av. Sossego'),
(2, 'Rua Aconhego'),
(5, 'Rua dos Lagos'),
(4, 'Rua Paraíso');

-- --------------------------------------------------------

--
-- Estrutura para tabela `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(11) NOT NULL,
  `nome` varchar(120) NOT NULL,
  `login` varchar(60) NOT NULL,
  `email` varchar(150) DEFAULT NULL,
  `telefone` varchar(20) DEFAULT NULL,
  `senha_hash` varchar(255) NOT NULL,
  `codigo_recuperacao` varchar(10) DEFAULT NULL,
  `codigo_expira_em` datetime DEFAULT NULL,
  `perfil` enum('funcionario_adm','sindico_adm','morador','funcionario','desenvolvedor') NOT NULL,
  `id_pessoa` int(11) DEFAULT NULL,
  `ativo` tinyint(1) NOT NULL DEFAULT 1,
  `criado_em` datetime NOT NULL DEFAULT current_timestamp(),
  `ultimo_acesso` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `usuarios`
--

INSERT INTO `usuarios` (`id`, `nome`, `login`, `email`, `telefone`, `senha_hash`, `codigo_recuperacao`, `codigo_expira_em`, `perfil`, `id_pessoa`, `ativo`, `criado_em`, `ultimo_acesso`) VALUES
(1, 'José Vinícius', 'josephDev', 'compcopycode@gmail.com', '51996203181', '$2y$10$VfdvKN5lidQbDzhHPTaGpuiakRcTokyd4.1IJ2utLvaTk.uKCumdC', NULL, NULL, 'desenvolvedor', NULL, 1, '2026-12-06 20:04:48', '2026-12-08 16:22:19'),
(2, 'Lisandro Luis', 'lisandro', NULL, '51999656491', '$2y$10$3gN1GTNfoxfXCipm/v9HuuZuBboPrTAS2xfryrsrqdFORjUU5Qvo2', NULL, NULL, 'sindico_adm', NULL, 0, '2026-12-06 20:14:00', NULL),
(3, 'Funcionário Padrão', 'funcionariopadrao', 'vs8077394@gmail.com', NULL, '$2y$10$JA22ptLI6UzBKeVmZT3fduilSfEub.eGT/H9fRArcVsUh0SsOP.qS', NULL, NULL, 'funcionario', NULL, 1, '2026-12-06 20:16:27', '2026-12-06 20:41:37'),
(4, 'sindicoTeste_1', 'sindicoteste_1', 'sindicoteste@gmail.com', '51900000001', '$2y$10$O6zUF84kmgxMR.yL2U99.ef3/XRlE27dcYSQJSW9upk1DY9asR53W', NULL, NULL, 'sindico_adm', NULL, 1, '2026-12-08 15:40:06', '2026-12-08 15:40:19'),
(5, 'funcionarioadmteste_1', 'funcionarioadmteste_1', 'funcionarioadmteste@gmail.com', '51900000002', '$2y$10$XYp9loDJmLbN39wUK/Ypi.ZEicfZNjEqQ/bFESc9QnDR4z/fwg4RO', NULL, NULL, 'funcionario_adm', NULL, 0, '2026-12-08 15:45:37', '2026-12-08 15:56:04'),
(6, 'funcionarioteste_1', 'funcionarioteste_1', 'funcionarioteste@gmail.com', '51900000003', '$2y$10$MFYWT6WRjx0qin4tNayU/.sgp9Qfjm8lm.TFwLgoCYKWt8ZKk7R3m', NULL, NULL, 'funcionario', NULL, 1, '2026-12-08 15:58:07', '2026-12-08 16:14:26');

-- --------------------------------------------------------

--
-- Estrutura para tabela `veiculos`
--

CREATE TABLE `veiculos` (
  `id` int(11) NOT NULL,
  `modelo` varchar(20) NOT NULL,
  `cor` varchar(20) NOT NULL,
  `tipo_placa` enum('Mercosul','Antiga') NOT NULL,
  `numero_placa` varchar(10) NOT NULL,
  `id_proprietario` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `veiculos`
--

INSERT INTO `veiculos` (`id`, `modelo`, `cor`, `tipo_placa`, `numero_placa`, `id_proprietario`) VALUES
(1, 'Creta', 'Branca', 'Mercosul', 'AAA0A01', 1),
(2, 'Strada', 'Prata', '', 'AAA-0001', 2),
(3, 'Fiesta', 'Vermelho', '', 'AAA0002', 3),
(4, 'Siena', 'Cinza', '', 'AAA-0003', 4),
(5, 'Captur', 'Branco', 'Antiga', 'AAA-0004', 5),
(6, 'Spacefox', 'Prata', 'Antiga', 'ITO-1810', 6);

-- --------------------------------------------------------

--
-- Estrutura para tabela `veiculos_visitantes`
--

CREATE TABLE `veiculos_visitantes` (
  `id` int(11) NOT NULL,
  `modelo` varchar(20) NOT NULL,
  `cor` varchar(20) NOT NULL,
  `tipo_placa` enum('Mercosul','Antiga') NOT NULL,
  `numero_placa` varchar(10) NOT NULL,
  `id_visitantes` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `veiculos_visitantes`
--

INSERT INTO `veiculos_visitantes` (`id`, `modelo`, `cor`, `tipo_placa`, `numero_placa`, `id_visitantes`) VALUES
(1, 'Weekend', 'Azul', 'Mercosul', 'DYA8C76', 1),
(2, 'Moto', 'Preta', 'Antiga', 'OUI0005', 2),
(3, 'Siena', 'Vermelho', 'Mercosul', 'IRV4I78', 3),
(4, 'Creta', 'Cinza', 'Mercosul', 'AAA0A06', 4);

-- --------------------------------------------------------

--
-- Estrutura para tabela `visitantes`
--

CREATE TABLE `visitantes` (
  `id` int(11) NOT NULL,
  `tipo` enum('Frequente','Visita','Entregador') NOT NULL,
  `primeiro_nome` varchar(250) NOT NULL,
  `tipo_documento` enum('CPF','RG','CNH') NOT NULL,
  `numero_documento` varchar(20) NOT NULL,
  `bloqueado` tinyint(4) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Despejando dados para a tabela `visitantes`
--

INSERT INTO `visitantes` (`id`, `tipo`, `primeiro_nome`, `tipo_documento`, `numero_documento`, `bloqueado`) VALUES
(1, 'Visita', 'Cassiano', 'CPF', '04559739030', 0),
(2, 'Entregador', 'Acácio da Silva', 'CPF', '00100100101', 0),
(3, 'Visita', 'José Vinicius', 'CPF', '05478825050', 0),
(4, 'Visita', 'Talita', 'CPF', '00100100109', 0);

--
-- Índices para tabelas despejadas
--

--
-- Índices de tabela `casas`
--
ALTER TABLE `casas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_casas_pessoas1` (`id_pessoa`),
  ADD KEY `fk_casas_lotes1` (`id_lote`);

--
-- Índices de tabela `lotes`
--
ALTER TABLE `lotes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_lotes_pessoas1` (`id_proprietario`),
  ADD KEY `fk_lotes_ruas1` (`id_rua`);

--
-- Índices de tabela `movimentacoes_moradores`
--
ALTER TABLE `movimentacoes_moradores`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_movimentacoes_moradores_veiculos1` (`id_veiculo`);

--
-- Índices de tabela `movimentacoes_visitantes`
--
ALTER TABLE `movimentacoes_visitantes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_movimentacoes_lotes1` (`id_lote_destino`),
  ADD KEY `fk_movimentacoes_visitantes_veiculos_visitantes1` (`id_veiculo_visitante`);

--
-- Índices de tabela `pessoas`
--
ALTER TABLE `pessoas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_documento_UNIQUE` (`numero_documento`);

--
-- Índices de tabela `reservas_salao`
--
ALTER TABLE `reservas_salao`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_reserva_pessoa` (`id_pessoa`),
  ADD KEY `fk_reserva_lote` (`id_lote`),
  ADD KEY `fk_reserva_usuario` (`criado_por`),
  ADD KEY `idx_reserva_data_hora` (`data_reserva`,`hora_inicio`,`hora_fim`);

--
-- Índices de tabela `ruas`
--
ALTER TABLE `ruas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nome_UNIQUE` (`nome`);

--
-- Índices de tabela `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `login_UNIQUE` (`login`),
  ADD KEY `fk_usuarios_pessoas` (`id_pessoa`);

--
-- Índices de tabela `veiculos`
--
ALTER TABLE `veiculos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_placa_UNIQUE` (`numero_placa`),
  ADD KEY `fk_veiculos_pessoas` (`id_proprietario`);

--
-- Índices de tabela `veiculos_visitantes`
--
ALTER TABLE `veiculos_visitantes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_placa_UNIQUE` (`numero_placa`),
  ADD KEY `fk_veiculos_visitantes_visitantes1` (`id_visitantes`);

--
-- Índices de tabela `visitantes`
--
ALTER TABLE `visitantes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `numero_documento_UNIQUE` (`numero_documento`);

--
-- AUTO_INCREMENT para tabelas despejadas
--

--
-- AUTO_INCREMENT de tabela `casas`
--
ALTER TABLE `casas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT de tabela `lotes`
--
ALTER TABLE `lotes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de tabela `movimentacoes_moradores`
--
ALTER TABLE `movimentacoes_moradores`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de tabela `movimentacoes_visitantes`
--
ALTER TABLE `movimentacoes_visitantes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `pessoas`
--
ALTER TABLE `pessoas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT de tabela `reservas_salao`
--
ALTER TABLE `reservas_salao`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de tabela `ruas`
--
ALTER TABLE `ruas`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de tabela `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de tabela `veiculos`
--
ALTER TABLE `veiculos`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de tabela `veiculos_visitantes`
--
ALTER TABLE `veiculos_visitantes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT de tabela `visitantes`
--
ALTER TABLE `visitantes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- Restrições para tabelas despejadas
--

--
-- Restrições para tabelas `casas`
--
ALTER TABLE `casas`
  ADD CONSTRAINT `fk_casas_lotes1` FOREIGN KEY (`id_lote`) REFERENCES `lotes` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_casas_pessoas1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id`) ON UPDATE CASCADE;

--
-- Restrições para tabelas `lotes`
--
ALTER TABLE `lotes`
  ADD CONSTRAINT `fk_lotes_pessoas1` FOREIGN KEY (`id_proprietario`) REFERENCES `pessoas` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_lotes_ruas1` FOREIGN KEY (`id_rua`) REFERENCES `ruas` (`id`) ON UPDATE CASCADE;

--
-- Restrições para tabelas `movimentacoes_moradores`
--
ALTER TABLE `movimentacoes_moradores`
  ADD CONSTRAINT `fk_movimentacoes_moradores_veiculos1` FOREIGN KEY (`id_veiculo`) REFERENCES `veiculos` (`id`) ON UPDATE CASCADE;

--
-- Restrições para tabelas `movimentacoes_visitantes`
--
ALTER TABLE `movimentacoes_visitantes`
  ADD CONSTRAINT `fk_movimentacoes_lotes1` FOREIGN KEY (`id_lote_destino`) REFERENCES `lotes` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_movimentacoes_visitantes_veiculos_visitantes1` FOREIGN KEY (`id_veiculo_visitante`) REFERENCES `veiculos_visitantes` (`id`) ON UPDATE CASCADE;

--
-- Restrições para tabelas `reservas_salao`
--
ALTER TABLE `reservas_salao`
  ADD CONSTRAINT `fk_reserva_lote` FOREIGN KEY (`id_lote`) REFERENCES `lotes` (`id`),
  ADD CONSTRAINT `fk_reserva_pessoa` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id`),
  ADD CONSTRAINT `fk_reserva_usuario` FOREIGN KEY (`criado_por`) REFERENCES `usuarios` (`id`);

--
-- Restrições para tabelas `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `fk_usuarios_pessoas` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Restrições para tabelas `veiculos`
--
ALTER TABLE `veiculos`
  ADD CONSTRAINT `fk_veiculos_pessoas` FOREIGN KEY (`id_proprietario`) REFERENCES `pessoas` (`id`) ON UPDATE CASCADE;

--
-- Restrições para tabelas `veiculos_visitantes`
--
ALTER TABLE `veiculos_visitantes`
  ADD CONSTRAINT `fk_veiculos_visitantes_visitantes1` FOREIGN KEY (`id_visitantes`) REFERENCES `visitantes` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
