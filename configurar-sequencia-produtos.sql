-- Executar no DBeaver conectado ao banco project_exo.
-- Configura os códigos automáticos de produtos a partir de 50.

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
