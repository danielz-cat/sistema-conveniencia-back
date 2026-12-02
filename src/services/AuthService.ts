import { dadosValidos, usuario } from "../data/mock"
import { Logininterface } from "../interfaces/loginInterface"
import { retornoInterface } from "../interfaces/retorno"
import { gerartoken } from "../jwt/jwt";

export class AuthService{
  
  private repository: new UsuarioRepository();

    async login ({email, senha}:Logininterface):Promise<retornoInterface<{ token: string}>> {
      const usuario = await this.repository.buscarusuarioPorcodigo(1);
      const token = gerartoken(usuario);
      
      return { mensagem: "Login realizado com sucesso", dados: { token } };
    };
}
