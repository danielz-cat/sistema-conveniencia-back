import { IUsuario } from "../model/iUsuario";
import { BancoDados } from "./BancoDados";

export class UsuarioRepository extends BancoDados<IUsuario> {
  protected tabela = "tb_usuario";

  async validarNomeUsuario(nome: string): Promise<boolean> {
    const resultado = await this.executarSqlUnico<{ existe: boolean }>(
      "SELECT EXISTS(SELECT 1 FROM tb_usuario WHERE tx_nome = $1) AS existe",
      [nome]
    );

    if (resultado === null) {
      return false;
    }

    return resultado.existe;
  }

  async buscarPorEmail(email: string): Promise<IUsuario | null> {
    return await this.executarSqlUnico<IUsuario>(
      `SELECT u.id_usuario AS id, u.tx_email AS email, u.tx_senha AS senha,
              u.tx_nome AS nome, p.tx_nome AS perfil
       FROM tb_usuario u
       JOIN tb_perfil p ON p.id_perfil = u.cd_perfil
       WHERE u.tx_email = $1 AND u.fl_ativo = true`,
      [email]
    );
  }

  async buscarTodos(): Promise<IUsuario[]> {
    return await this.executarSql<IUsuario>(
      "SELECT id_usuario AS id, tx_email AS email, tx_senha AS senha, tx_nome AS nome FROM tb_usuario WHERE fl_ativo = true"
    );
  }

  async buscarPorId(id: number): Promise<IUsuario | null> {
    return await this.executarSqlUnico<IUsuario>(
      "SELECT id_usuario AS id, tx_email AS email, tx_senha AS senha, tx_nome AS nome FROM tb_usuario WHERE id_usuario = $1",
      [id]
    );
  }

  async salvar(dados: Omit<IUsuario, "id">): Promise<IUsuario> {
    const perfil = await this.executarSqlUnico<{ id: number }>(
      "SELECT id_perfil AS id FROM tb_perfil WHERE tx_nome = 'Atendimento' LIMIT 1"
    );

    const usuario = await this.executarSqlUnico<IUsuario>(
      "INSERT INTO tb_usuario (cd_perfil, tx_email, tx_senha, tx_nome) VALUES ($1, $2, $3, $4) RETURNING id_usuario AS id, tx_email AS email, tx_senha AS senha, tx_nome AS nome",
      [perfil?.id ?? 1, dados.email, dados.senha, dados.nome]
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
    const atual = await this.buscarPorId(id);
    if (!atual) return null;

    return await this.executarSqlUnico<IUsuario>(
      `UPDATE tb_usuario
       SET tx_email = $1, tx_senha = $2, tx_nome = $3
       WHERE id_usuario = $4
       RETURNING id_usuario AS id, tx_email AS email, tx_senha AS senha, tx_nome AS nome`,
      [dados.email ?? atual.email, dados.senha ?? atual.senha, dados.nome ?? atual.nome, id]
    );
  }

  async deletar(id: number): Promise<boolean> {
    const rows = await this.executarSql<IUsuario>(
      "UPDATE tb_usuario SET fl_ativo = false WHERE id_usuario = $1 AND fl_ativo = true RETURNING id_usuario",
      [id]
    );
    return rows.length > 0;
  }
}
