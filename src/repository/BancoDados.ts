import { bancoDados } from "../database/poll";

export interface IRepository<T> {
  buscarTodos(): Promise<T[]>;
  buscarPorId(id: number): Promise<T | null>;
  salvar(dados: Omit<T, "id">): Promise<T>;
  atualizar(id: number, dados: Partial<Omit<T, "id">>): Promise<T | null>;
  deletar(id: number): Promise<boolean>;
}

export abstract class BancoDados<T> implements IRepository<T> {
  protected abstract tabela: string;

  async buscarTodos(): Promise<T[]> {
    return await this.executarSql<T>(`SELECT * FROM ${this.tabela}`);
  }

  async buscarPorId(id: number): Promise<T | null> {
    const tabelaSemPrefixo = this.tabela.replace(/^tb_/, "");
    return await this.executarSqlUnico<T>(
      `SELECT * FROM ${this.tabela} WHERE ID_${tabelaSemPrefixo} = $1`,
      [id]
    );
  }

  abstract salvar(dados: Omit<T, "id">): Promise<T>;
  abstract atualizar(id: number, dados: Partial<Omit<T, "id">>): Promise<T | null>;

  async deletar(id: number): Promise<boolean> {
    const tabelaSemPrefixo = this.tabela.replace(/^tb_/, "");
    const rows = await this.executarSql<T>(
      `DELETE FROM ${this.tabela} WHERE ID_${tabelaSemPrefixo} = $1 RETURNING *`,
      [id]
    );
    return rows.length > 0;
  }

  protected async executarSql<R = T>(sql: string, params: unknown[] = []): Promise<R[]> {
    const { rows } = await bancoDados.query(sql, params);
    return rows as R[];
  }

  protected async executarSqlUnico<R = T>(sql: string, params: unknown[] = []): Promise<R | null> {
    const rows = await this.executarSql<R>(sql, params);
    return rows[0] ?? null;
  }

}

