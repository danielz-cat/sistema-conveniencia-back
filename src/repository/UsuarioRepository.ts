import { IUsuario } from "../model/iUsuario";
import { BancoDados } from "./BancoDados";

export class UsuarioRepository extends BancoDados<IUsuario> {
  protected tabela = "tb_usuario";
  
    async validarNomeUsuario(nome: string): Promise<boolean | null> {
    return await this.executarSqlUnico(
        "SELECT EXISTS(SELECT 1 FROM tb_usuario WHERE TX_nome = $1)",
        [nome] 
    )
  }
  async salvar(dados: Omit<IUsuario, "id">): Promise<IUsuario> {
    const a = await this.executarSqlUnico<IUsuario>(
      "Insert into tb_usuario (ID_usuario, TX_email, TX_senha, TX_nome) values ( $1, $2, $3) returning *",
      [dados.email, dados.senha, dados.nome]
    );
    if(!a) throw new Error ("Nao existe");

    return a;
  }

  async atualizar(
    id: number,
    dados: Partial<Omit<IUsuario, "id">>,
  ): Promise<IUsuario | null> {
    return await this.executarSqlUnico<IUsuario>(
      "UPDATE tb_usuario SET TX_email = $1, TX_senha = $2, TX_nome = $3 WHERE ID_usuario = $4 returning *",
      [dados.email, dados.senha, dados.nome, id]
    );
  }


}
