import { dadosValidos, usuario } from "../data/mock"
import { Login } from "../interfaces/login"
import { retornoInterface } from "../interfaces/retorno"


export class AuthService{
    async login ({email, senha}:Login)  {
      if(senha == dadosValidos.senha && 
        email == dadosValidos.email){
         return "login funcionando"
        }
      
      return "usuario nao cadastrado"
    };
}