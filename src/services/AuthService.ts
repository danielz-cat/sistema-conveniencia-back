import { Logininterface } from "../interfaces/loginInterface";
import { retornoInterface } from "../interfaces/retorno";
import { gerartoken, Perfil } from "../jwt/jwt";
import { UsuarioRepository } from "../repository/UsuarioRepository";

export class AuthService {
  private repository = new UsuarioRepository();

  async login(
    { email, senha }: Logininterface
  ): Promise<retornoInterface<{ token: string }>> {
    const usuario = await this.repository.buscarPorEmail(email);
    if (!usuario || usuario.senha !== senha) {
      throw new Error("Email ou senha inválidos");
    }

    const token = gerartoken(usuario.id, Perfil.Admin);
    return { mensagem: "Login realizado com sucesso", dados: { token } };
  }
}
