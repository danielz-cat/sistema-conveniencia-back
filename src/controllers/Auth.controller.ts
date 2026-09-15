import { Request, Response } from "express";
import { retornoInterface } from "../interfaces/retorno";
import { dadosValidos, usuario } from "../data/mock";
import { Login } from "../interfaces/loginInterface";
import { AuthService } from "../services/AuthService";
import { gerartoken } from "../server";




export class Authcontroller{

    constructor(private authService = new AuthService()){}
        
    async login (req: Request, res: Response)  {
      const{email, senha}:Login = req.body;
    
      const retorne:retornoInterface = {
         mensagem:"erro no login"
      }
    
      if(email != null &&
        email == dadosValidos.email){
          const idusuario = 18;
          const token = gerartoken(idusuario);

         return {mensagem: "Login realizado com sucesso", token: token};
        }
      const retorno = this.authService.login({ email, senha});
      return res.status(200).json(retorno);
    };
}