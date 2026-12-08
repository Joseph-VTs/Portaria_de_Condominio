CREATE TABLE ruas(
    id INT AUTO_INCREMENT,
    nome VARCHAR(30) NOT NULL UNIQUE,

    PRIMARY KEY(id)
);

CREATE TABLE pessoas(
    id INT AUTO_INCREMENT,
    tipo ENUM('Proprietário', 'Morador', 'Inquilíno') NOT NULL,
    nome_completo VARCHAR(250) NOT NULL,
    tipo_documento ENUM('CPF', 'RG', 'CNH') NOT NULL,
    numero_documento VARCHAR(20) NOT NULL UNIQUE,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    bloqueado BOOLEAN DEFAULT 0,

    PRIMARY KEY(id)
);

CREATE TABLE veiculos(
    id INT AUTO_INCREMENT,
    id_proprietario INT NOT NULL,
    modelo VARCHAR(20) NOT NULL,
    cor VARCHAR(20) NOT NULL,
    tipo_placa ENUM('Antiga', 'Mercosul') NOT NULL,
    numero_placa VARCHAR(10) NOT NULL UNIQUE,

    PRIMARY KEY(id),
    FOREIGN KEY(id_proprietario) REFERENCES pessoas(id)
);

CREATE TABLE lotes(
    id INT AUTO_INCREMENT,
    id_proprietario INT NOT NULL,
    bloco CHAR(1) NOT NULL,
    numero_lote INT NOT NULL,
    id_rua INT NOT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP

    PRIMARY KEY(id),
    FOREIGN KEY(id_proprietario) REFERENCES pessoas(id),
    FOREIGN KEY(id_rua) REFERENCES ruas(id)
);

CREATE TABLE casas(
    id INT AUTO_INCREMENT,
    numero INT NOT NULL,
    id_pessoa INT NOT NULL,
    id_lote INT NOT NULL,

    PRIMARY KEY(id),
    FOREIGN KEY(id_pessoa) REFERENCES pessoas(id),
    FOREIGN KEY(id_lote) REFERENCES lotes(id)
);

CREATE TABLE movimentacoes_moradores(
    id INT AUTO_INCREMENT,
    entrada_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    saida_em DATETIME NULL,
    id_veiculo INT NOT NULL,

    PRIMARY KEY(id),
    FOREIGN KEY(id_veiculo) REFERENCES veiculos(id)
);

-- VISITANTES
CREATE TABLE visitantes(
    id INT AUTO_INCREMENT,
    tipo ENUM('Frequente', 'Visita', 'Prestador de Serviço', 'Entregador') NOT NULL,
    primeiro_nome VARCHAR(250) NOT NULL,
    tipo_documento ENUM('CPF', 'RG', 'CNH') NOT NULL,
    numero_documento VARCHAR(20) NOT NULL UNIQUE,
    bloqueado BOOLEAN DEFAULT 0,

    PRIMARY KEY(id)
);

CREATE TABLE veiculos_visitantes(
    id INT AUTO_INCREMENT,
    id_condutor INT NOT NULL,
    modelo VARCHAR(20) NOT NULL,
    cor VARCHAR(20) NOT NULL,
    tipo_placa ENUM('Antiga', 'Mercosul') NOT NULL,
    numero_placa VARCHAR(10) NOT NULL UNIQUE,

    PRIMARY KEY(id),
    FOREIGN KEY(id_condutor) REFERENCES visitantes(id)
);

CREATE TABLE movimentacoes_visitantes(
    id INT AUTO_INCREMENT,
    entrada_em DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    saida_em DATETIME NULL,
    id_lote_destino INT NOT NULL,
    obs VARCHAR(250) NOT NULL,
    id_veiculo_visitante INT NOT NULL,

    PRIMARY KEY(id),
    FOREIGN KEY(id_lote_destino) REFERENCES lotes(id),
    FOREIGN KEY(id_veiculo_visitante) REFERENCES veiculos_visitantes(id)
);

-- Se visitante for = 'Visita' e trocar para = 'Prestador de Serviço'
-- movimentacoes, pessoas, veiculos foram separados para separar Morador de Visitante
-- visitantes bloqueado = 1: Trancado na portaria, e cadastro deve receber vermelho


-- Salão de Festas
CREATE TABLE IF NOT EXISTS reservas_salao (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_pessoa INT NOT NULL,
    id_lote INT NULL,
    data_reserva DATE NOT NULL,
    observacao VARCHAR(255) NULL,
    criado_por INT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reserva_pessoa FOREIGN KEY (id_pessoa) REFERENCES pessoas(id),
    CONSTRAINT fk_reserva_lote FOREIGN KEY (id_lote) REFERENCES lotes(id),
    CONSTRAINT fk_reserva_usuario FOREIGN KEY (criado_por) REFERENCES usuarios(id),
    CONSTRAINT uq_reserva_data UNIQUE (data_reserva)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;