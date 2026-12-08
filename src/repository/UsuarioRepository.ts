import { IUsuario } from "../model/iUsuario";
import { BancoDados } from "./BancoDados";

export class UsuarioRepository extends BancoDados<IUsuario> {
  protected tabela = "tb_usuario";

  async validarNomeUsuario(nome: string): Promise<boolean> {
    const resultado = await this.executarSqlUnico<{ existe: boolean }>(
      "SELECT EXISTS(SELECT 1 FROM tb_usuario WHERE TX_nome = $1) AS existe",
      [nome]
    );

    if (resultado === null) {
      return false;
    }

    return resultado.existe;
  }

  async buscarTodos(): Promise<IUsuario[]> {
    return await this.executarSql<IUsuario>(
      "SELECT ID_usuario AS id, TX_email AS email, TX_senha AS senha, TX_nome AS nome FROM tb_usuario"
    );
  }

  async buscarPorId(id: number): Promise<IUsuario | null> {
    return await this.executarSqlUnico<IUsuario>(
      "SELECT ID_usuario AS id, TX_email AS email, TX_senha AS senha, TX_nome AS nome FROM tb_usuario WHERE ID_usuario = $1",
      [id]
    );
  }

  async salvar(dados: Omit<IUsuario, "id">): Promise<IUsuario> {
    const usuario = await this.executarSqlUnico<IUsuario>(
      "INSERT INTO tb_usuario (TX_email, TX_senha, TX_nome) VALUES ($1, $2, $3) RETURNING ID_usuario AS id, TX_email AS email, TX_senha AS senha, TX_nome AS nome",
      [dados.email, dados.senha, dados.nome]
    );

    if (usuario === null) {
      throw new Error("Não foi possível salvar o usuário");
    }

    return usuario;
  }

  async atualizar(
    id: number,
    dados: Partial<Omit<IUsuario, "id">>,
  ): Promise<IUsuario | null> {
    return await this.executarSqlUnico<IUsuario>(
      "UPDATE tb_usuario SET TX_email = $1, TX_senha = $2, TX_nome = $3 WHERE ID_usuario = $4 RETURNING ID_usuario AS id, TX_email AS email, TX_senha AS senha, TX_nome AS nome",
      [dados.email, dados.senha, dados.nome, id]
    );
  }
}
