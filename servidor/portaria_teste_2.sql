DROP DATABASE IF EXISTS portaria_teste_2;

CREATE DATABASE portaria_teste_2
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE portaria_teste_2;

-- 1. Ruas
CREATE TABLE ruas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(20) NOT NULL,
    CONSTRAINT nome_UNIQUE UNIQUE (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Pessoas (Proprietário, Morador, Aluguel)
CREATE TABLE pessoas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('Proprietário', 'Morador', 'Aluguel') NOT NULL,
    nome_completo VARCHAR(250) NOT NULL,
    tipo_documento ENUM('CPF', 'RG', 'CNH') NOT NULL,
    numero_documento VARCHAR(20) NOT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    bloqueado TINYINT NOT NULL DEFAULT 0,
    CONSTRAINT numero_documento_UNIQUE UNIQUE (numero_documento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Lotes
CREATE TABLE lotes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    bloco CHAR(1) NOT NULL,
    numero_lote INT NOT NULL,
    id_proprietario INT NOT NULL,
    id_rua INT NOT NULL,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lotes_pessoas1
        FOREIGN KEY (id_proprietario) REFERENCES pessoas (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_lotes_ruas1
        FOREIGN KEY (id_rua) REFERENCES ruas (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Casas
CREATE TABLE casas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    numero VARCHAR(45) NOT NULL,
    id_pessoa INT NOT NULL,
    id_lote INT NOT NULL,
    CONSTRAINT fk_casas_pessoas1
        FOREIGN KEY (id_pessoa) REFERENCES pessoas (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_casas_lotes1
        FOREIGN KEY (id_lote) REFERENCES lotes (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Veículos de moradores/proprietários
CREATE TABLE veiculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    modelo VARCHAR(20) NOT NULL,
    cor VARCHAR(20) NOT NULL,
    tipo_placa ENUM('Mercosul', 'Antiga') NOT NULL,
    numero_placa VARCHAR(10) NOT NULL,
    id_proprietario INT NOT NULL,
    CONSTRAINT numero_placa_UNIQUE UNIQUE (numero_placa),
    CONSTRAINT fk_veiculos_pessoas
        FOREIGN KEY (id_proprietario) REFERENCES pessoas (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Movimentações de moradores
CREATE TABLE movimentacoes_moradores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entrada_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    saida_em DATETIME NULL DEFAULT NULL,
    id_veiculo INT NOT NULL,
    CONSTRAINT fk_movimentacoes_moradores_veiculos1
        FOREIGN KEY (id_veiculo) REFERENCES veiculos (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Visitantes
CREATE TABLE visitantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('Frequente', 'Visita', 'Entregador') NOT NULL,
    primeiro_nome VARCHAR(250) NOT NULL,
    tipo_documento ENUM('CPF', 'RG', 'CNH') NOT NULL,
    numero_documento VARCHAR(20) NOT NULL,
    bloqueado TINYINT NOT NULL DEFAULT 0,
    CONSTRAINT numero_documento_UNIQUE UNIQUE (numero_documento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Veículos de visitantes
CREATE TABLE veiculos_visitantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    modelo VARCHAR(20) NOT NULL,
    cor VARCHAR(20) NOT NULL,
    tipo_placa ENUM('Mercosul', 'Antiga') NOT NULL,
    numero_placa VARCHAR(10) NOT NULL,
    id_visitantes INT NOT NULL,
    CONSTRAINT numero_placa_UNIQUE UNIQUE (numero_placa),
    CONSTRAINT fk_veiculos_visitantes_visitantes1
        FOREIGN KEY (id_visitantes) REFERENCES visitantes (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Movimentações de visitantes
CREATE TABLE movimentacoes_visitantes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    entrada_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    saida_em DATETIME NULL DEFAULT NULL,
    id_lote_destino INT NOT NULL,
    obs VARCHAR(250) NULL DEFAULT NULL,
    id_veiculo_visitante INT NULL DEFAULT NULL,
    CONSTRAINT fk_movimentacoes_lotes1
        FOREIGN KEY (id_lote_destino) REFERENCES lotes (id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_movimentacoes_visitantes_veiculos_visitantes1
        FOREIGN KEY (id_veiculo_visitante) REFERENCES veiculos_visitantes (id)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;








USE portaria_teste_2;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(120) NOT NULL,
    login VARCHAR(60) NOT NULL,
    senha_hash VARCHAR(255) NOT NULL,
    perfil ENUM('funcionario_adm', 'sindico_adm', 'morador') NOT NULL,
    id_pessoa INT NULL DEFAULT NULL,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ultimo_acesso DATETIME NULL DEFAULT NULL,
    CONSTRAINT login_UNIQUE UNIQUE (login),
    CONSTRAINT fk_usuarios_pessoas
        FOREIGN KEY (id_pessoa) REFERENCES pessoas (id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;