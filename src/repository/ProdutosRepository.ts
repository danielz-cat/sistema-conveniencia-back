import { Produtos } from "../interfaces/produtos";
import { BancoDados } from "./BancoDados";
import { bancoDados } from "../database/poll";

interface ProdutoBanco {
  id: number;
  codigo: string;
  nome: string;
  valor: number | string;
  quantidade: number;
}

export class ProdutosRepository extends BancoDados<Produtos & { id: number }> {
  protected tabela = "tb_produto";

  private mapear(produto: ProdutoBanco): Produtos & { id: number } {
    return {
      id: produto.id,
      codigo: Number(produto.codigo) || produto.id,
      nome: produto.nome,
      valor: Number(produto.valor),
      quantidade: Number(produto.quantidade),
    };
  }

  async buscarTodos(): Promise<(Produtos & { id: number })[]> {
    const produtos = await this.executarSql<ProdutoBanco>(
      `SELECT p.id_produto AS id, p.tx_codigo AS codigo, p.tx_nome AS nome,
              p.vl_valor AS valor, COALESCE(e.nr_quantidade, 0) AS quantidade
       FROM tb_produto p
       LEFT JOIN tb_estoque e ON e.cd_produto = p.id_produto
       WHERE p.fl_ativo = true
       ORDER BY p.id_produto`
    );
    return produtos.map((produto) => this.mapear(produto));
  }

  async buscarPorId(id: number): Promise<(Produtos & { id: number }) | null> {
    const produto = await this.executarSqlUnico<ProdutoBanco>(
      `SELECT p.id_produto AS id, p.tx_codigo AS codigo, p.tx_nome AS nome,
              p.vl_valor AS valor, COALESCE(e.nr_quantidade, 0) AS quantidade
       FROM tb_produto p
       LEFT JOIN tb_estoque e ON e.cd_produto = p.id_produto
       WHERE p.id_produto = $1 OR p.tx_codigo = $1::text`,
      [id]
    );
    return produto ? this.mapear(produto) : null;
  }

  async salvar(dados: Omit<Produtos, "id">): Promise<Produtos & { id: number }> {
    const categoria = await this.executarSqlUnico<{ id: number }>(
      "SELECT id_categoria AS id FROM tb_categoria ORDER BY id_categoria LIMIT 1"
    );
    if (!categoria) throw new Error("Nenhuma categoria cadastrada");


    // SEQUENCE COM DEFAULT NA TABELA 
    // CREATE SEQUENCE IF NOT EXISTS seq_produto START WITH 1;
    // ALTER TABLE tb_produto ALTER COLUMN tx_codigo SET DEFAULT nextval('seq_produto');
    
    const ultimo = await this.executarSqlUnico<{ codigo: string }>(
      `SELECT MAX(CAST(tx_codigo AS NUMERIC))::text AS codigo
       FROM tb_produto
      WHERE fl_ativo = true AND tx_codigo ~ '^[0-9]+$'`
    );
    let proximoCodigo = 1;
    if (ultimo?.codigo && /^\d+$/.test(ultimo.codigo)) {
      proximoCodigo = Number(ultimo.codigo) + 1;
    }

    const produto = await this.executarSqlUnico<ProdutoBanco>(
      `WITH novo AS (
        INSERT INTO tb_produto (cd_categoria, tx_nome, tx_codigo, vl_valor)
        VALUES ($1, $2, $3, $4)
        RETURNING id_produto, tx_codigo, tx_nome, vl_valor
      ), estoque AS (
        INSERT INTO tb_estoque (cd_produto, nr_quantidade)
        SELECT id_produto, $5 FROM novo
        RETURNING cd_produto, nr_quantidade
      )
      SELECT novo.id_produto AS id, novo.tx_codigo AS codigo, novo.tx_nome AS nome,
             novo.vl_valor AS valor, estoque.nr_quantidade AS quantidade
      FROM novo JOIN estoque ON estoque.cd_produto = novo.id_produto`,
      [categoria.id, dados.nome, String(proximoCodigo), dados.valor, dados.quantidade]
    );
    if (!produto) throw new Error("Não foi possível salvar o produto");
    return this.mapear(produto);
  }

  async atualizar(
    id: number,
    dados: Partial<Omit<Produtos, "id" | "codigo">>
  ): Promise<(Produtos & { id: number }) | null> {
    const atual = await this.buscarPorId(id);
    if (!atual) return null;

    await this.executarSqlUnico(
      "UPDATE tb_produto SET tx_nome = $1, vl_valor = $2 WHERE id_produto = $3",
      [dados.nome ?? atual.nome, dados.valor ?? atual.valor, atual.id]
    );
    await this.executarSqlUnico(
      "UPDATE tb_estoque SET nr_quantidade = $1 WHERE cd_produto = $2",
      [dados.quantidade ?? atual.quantidade, atual.id]
    );

    return await this.buscarPorId(atual.id);
  }

  async deletar(id: number): Promise<boolean> {
    const produto = await this.buscarPorId(id);
    if (!produto) return false;

    await this.executarSql(
      "DELETE FROM tb_estoque WHERE cd_produto = $1",
      [produto.id]
    );
    const rows = await this.executarSql(
      "UPDATE tb_produto SET fl_ativo = false WHERE id_produto = $1 RETURNING id_produto",
      [produto.id]
    );
    return rows.length > 0;
  }

  async registrarVenda(
    itens: Array<{ codigo: number; quantidade: number }>
  ): Promise<{ vendaId: number; total: number }> {
    const cliente = await bancoDados.connect();
    try {
      await cliente.query("BEGIN");
      let total = 0;

      for (const item of itens) {
        if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
          throw new Error("Quantidade inválida");
        }

        const resultado = await cliente.query(
          `UPDATE tb_produto
           SET fl_ativo = fl_ativo
           WHERE id_produto = $1 OR tx_codigo = $1::text
           RETURNING id_produto, vl_valor`,
          [item.codigo]
        );

        if (resultado.rowCount === 0) throw new Error(`Produto ${item.codigo} não encontrado`);

        const produtoId = Number(resultado.rows[0].id_produto);
        const estoque = await cliente.query(
          `UPDATE tb_estoque
           SET nr_quantidade = nr_quantidade - $1
           WHERE cd_produto = $2 AND nr_quantidade >= $1
           RETURNING nr_quantidade`,
          [item.quantidade, produtoId]
        );

        if (estoque.rowCount === 0) {
          throw new Error(`Estoque insuficiente para o produto ${item.codigo}`);
        }

        total += Number(resultado.rows[0].vl_valor) * item.quantidade;
      }

      const usuario = await cliente.query(
        "SELECT id_usuario FROM tb_usuario WHERE fl_ativo = true ORDER BY id_usuario LIMIT 1"
      );
      const pagamento = await cliente.query(
        "SELECT id_forma_pagamento FROM tb_forma_pagamento ORDER BY id_forma_pagamento LIMIT 1"
      );

      if (usuario.rowCount === 0 || pagamento.rowCount === 0) {
        throw new Error("É necessário cadastrar usuário e forma de pagamento");
      }

      const venda = await cliente.query(
        `INSERT INTO tb_venda (cd_usuario, cd_forma_pagamento, vl_total)
         VALUES ($1, $2, $3) RETURNING id_venda`,
        [usuario.rows[0].id_usuario, pagamento.rows[0].id_forma_pagamento, total]
      );
      const vendaId = Number(venda.rows[0].id_venda);

      for (const item of itens) {
        const produto = await cliente.query(
          "SELECT id_produto, vl_valor FROM tb_produto WHERE id_produto = $1 OR tx_codigo = $1::text",
          [item.codigo]
        );
        await cliente.query(
          `INSERT INTO tb_venda_produto
           (cd_venda, cd_produto, nr_quantidade, vl_valor)
           VALUES ($1, $2, $3, $4)`,
          [vendaId, produto.rows[0].id_produto, item.quantidade, produto.rows[0].vl_valor]
        );
      }

      await cliente.query("COMMIT");
      return { vendaId, total };
    } catch (erro) {
      await cliente.query("ROLLBACK");
      throw erro;
    } finally {
      cliente.release();
    }
  }

  async listarVendas(): Promise<Array<Record<string, unknown>>> {
    const vendas = await this.executarSql<Record<string, unknown>>(
      `SELECT v.id_venda AS id, v.dt_venda AS data, v.vl_total AS total,
              v.fl_cancelada AS cancelada
       FROM tb_venda v
       ORDER BY v.id_venda DESC`
    );
    return vendas;
  }

  async cancelarVenda(id: number): Promise<Record<string, unknown> | null> {
    const cliente = await bancoDados.connect();
    try {
      await cliente.query("BEGIN");
      const venda = await cliente.query(
        "SELECT id_venda, fl_cancelada FROM tb_venda WHERE id_venda = $1",
        [id]
      );
      if (venda.rowCount === 0) {
        await cliente.query("ROLLBACK");
        return null;
      }
      if (venda.rows[0].fl_cancelada) {
        throw new Error("Venda já está cancelada");
      }

      const itens = await cliente.query(
        "SELECT cd_produto, nr_quantidade FROM tb_venda_produto WHERE cd_venda = $1",
        [id]
      );
      for (const item of itens.rows) {
        await cliente.query(
          "UPDATE tb_estoque SET nr_quantidade = nr_quantidade + $1 WHERE cd_produto = $2",
          [item.nr_quantidade, item.cd_produto]
        );
      }

      const cancelada = await cliente.query(
        "UPDATE tb_venda SET fl_cancelada = true WHERE id_venda = $1 RETURNING id_venda AS id, vl_total AS total, fl_cancelada AS cancelada",
        [id]
      );
      await cliente.query("COMMIT");
      return cancelada.rows[0];
    } catch (erro) {
      await cliente.query("ROLLBACK");
      throw erro;
    } finally {
      cliente.release();
    }
  }
}
