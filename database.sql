

CREATE SEQUENCE IF NOT EXISTS seq_perfil START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_usuario START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_categoria START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_produto START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_estoque START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_forma_pagamento START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_venda START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_venda_produto START WITH 1;
CREATE SEQUENCE IF NOT EXISTS seq_codigo_produto START WITH 50;

CREATE TABLE IF NOT EXISTS tb_perfil (
  id_perfil NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_perfil'),
  tx_nome VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tb_usuario (
  id_usuario NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_usuario'),
  cd_perfil NUMERIC(18, 0) NOT NULL REFERENCES tb_perfil(id_perfil),
  tx_nome VARCHAR(150) NOT NULL,
  tx_email VARCHAR(255) NOT NULL UNIQUE,
  tx_senha VARCHAR(255) NOT NULL,
  fl_ativo BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS tb_categoria (
  id_categoria NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_categoria'),
  tx_nome VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tb_produto (
  id_produto NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_produto'),
  cd_categoria NUMERIC(18, 0) NOT NULL REFERENCES tb_categoria(id_categoria),
  tx_nome VARCHAR(150) NOT NULL,
  tx_codigo VARCHAR(50) NOT NULL UNIQUE,
  vl_custo NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (vl_custo >= 0),
  vl_valor NUMERIC(12, 2) NOT NULL CHECK (vl_valor >= 0),
  fl_ativo BOOLEAN NOT NULL DEFAULT true
);

CREATE OR REPLACE FUNCTION fn_proximo_codigo_produto()
RETURNS VARCHAR(50)
LANGUAGE plpgsql
AS $$
DECLARE
  codigo BIGINT;
BEGIN
  LOOP
    codigo := nextval('seq_codigo_produto');
    EXIT WHEN NOT EXISTS (
      SELECT 1 FROM tb_produto WHERE tx_codigo = codigo::text
    );
  END LOOP;

  RETURN codigo::text;
END;
$$;

ALTER TABLE tb_produto
  ALTER COLUMN tx_codigo SET DEFAULT fn_proximo_codigo_produto();

CREATE TABLE IF NOT EXISTS tb_estoque (
  id_estoque NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_estoque'),
  cd_produto NUMERIC(18, 0) NOT NULL UNIQUE REFERENCES tb_produto(id_produto),
  nr_quantidade NUMERIC(18, 0) NOT NULL DEFAULT 0 CHECK (nr_quantidade >= 0),
  nr_estoque_minimo NUMERIC(18, 0) NOT NULL DEFAULT 0 CHECK (nr_estoque_minimo >= 0),
  fl_ativo BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS tb_forma_pagamento (
  id_forma_pagamento NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_forma_pagamento'),
  tx_nome VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS tb_venda (
  id_venda NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_venda'),
  cd_usuario NUMERIC(18, 0) NOT NULL REFERENCES tb_usuario(id_usuario),
  cd_forma_pagamento NUMERIC(18, 0) NOT NULL REFERENCES tb_forma_pagamento(id_forma_pagamento),
  dt_venda TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  vl_total NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (vl_total >= 0),
  fl_cancelada BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS tb_venda_produto (
  id_venda_produto NUMERIC(18, 0) PRIMARY KEY DEFAULT nextval('seq_venda_produto'),
  cd_venda NUMERIC(18, 0) NOT NULL REFERENCES tb_venda(id_venda),
  cd_produto NUMERIC(18, 0) NOT NULL REFERENCES tb_produto(id_produto),
  nr_quantidade NUMERIC(18, 0) NOT NULL CHECK (nr_quantidade > 0),
  vl_valor NUMERIC(12, 2) NOT NULL CHECK (vl_valor >= 0)
);

CREATE OR REPLACE FUNCTION fn_verificar_estoque()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  quantidade_disponivel NUMERIC;
BEGIN
  SELECT nr_quantidade
  INTO quantidade_disponivel
  FROM tb_estoque
  WHERE cd_produto = NEW.cd_produto
  FOR UPDATE;

  IF quantidade_disponivel IS NULL THEN
    RAISE EXCEPTION 'Produto não possui registro de estoque.';
  END IF;

  IF quantidade_disponivel < NEW.nr_quantidade THEN
    RAISE EXCEPTION 'Quantidade insuficiente no estoque.';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_verificar_estoque ON tb_venda_produto;
CREATE TRIGGER trg_verificar_estoque
BEFORE INSERT ON tb_venda_produto
FOR EACH ROW
EXECUTE FUNCTION fn_verificar_estoque();

CREATE OR REPLACE VIEW vw_categorias AS
SELECT id_categoria, tx_nome AS categoria
FROM tb_categoria;

CREATE INDEX IF NOT EXISTS idx_categoria_nome ON tb_categoria(tx_nome);
CREATE INDEX IF NOT EXISTS idx_venda_data ON tb_venda(dt_venda);

INSERT INTO tb_perfil(tx_nome)
VALUES ('Administrador'), ('Atendimento')
ON CONFLICT (tx_nome) DO NOTHING;

INSERT INTO tb_usuario(cd_perfil, tx_nome, tx_email, tx_senha, fl_ativo)
SELECT id_perfil, 'Administrador', 'danieladm', '123456', true
FROM tb_perfil
WHERE tx_nome = 'Administrador'
ON CONFLICT (tx_email) DO NOTHING;

INSERT INTO tb_categoria(tx_nome)
VALUES ('Eletrônicos'), ('Informática'), ('Móveis'), ('Acessórios')
ON CONFLICT (tx_nome) DO NOTHING;

INSERT INTO tb_forma_pagamento(tx_nome)
VALUES ('Dinheiro'), ('Cartão de crédito'), ('Pix')
ON CONFLICT (tx_nome) DO NOTHING;

INSERT INTO tb_produto(cd_categoria, tx_nome, tx_codigo, vl_custo, vl_valor)
SELECT c.id_categoria, p.tx_nome, p.tx_codigo, p.vl_custo, p.vl_valor
FROM (
  VALUES
    ('Eletrônicos', 'Refrigerante 2l', '7891001', 5.50, 8.99),
    ('Acessórios', 'Biscoito recheado', '7891002', 1.20, 2.50),
    ('Informática', 'Café tradicional 500g', '7891003', 6.50, 9.75),
    ('Móveis', 'Queijo mussarela 200g', '7891004', 8.50, 12.50)
) AS p(tx_categoria, tx_nome, tx_codigo, vl_custo, vl_valor)
JOIN tb_categoria c ON c.tx_nome = p.tx_categoria
ON CONFLICT (tx_codigo) DO NOTHING;

INSERT INTO tb_estoque(cd_produto, nr_quantidade, nr_estoque_minimo, fl_ativo)
SELECT id_produto, 20, 5, true
FROM tb_produto
ON CONFLICT (cd_produto) DO NOTHING;

BEGIN;

CREATE SEQUENCE IF NOT EXISTS public.seq_codigo_produto
  START WITH 50;

CREATE OR REPLACE FUNCTION public.fn_proximo_codigo_produto()
RETURNS VARCHAR(50)
LANGUAGE plpgsql
AS $$
DECLARE
  codigo BIGINT;
BEGIN
  LOOP
    codigo := nextval('public.seq_codigo_produto');
    EXIT WHEN NOT EXISTS (
      SELECT 1
      FROM public.tb_produto
      WHERE tx_codigo = codigo::text
    );
  END LOOP;

  RETURN codigo::text;
END;
$$;

ALTER TABLE public.tb_produto
  ALTER COLUMN tx_codigo
  SET DEFAULT public.fn_proximo_codigo_produto();

ALTER SEQUENCE public.seq_codigo_produto
  OWNED BY public.tb_produto.tx_codigo;

ALTER SEQUENCE public.seq_codigo_produto
  RESTART WITH 50;

COMMIT;
