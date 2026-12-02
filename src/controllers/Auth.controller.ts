import { Request, Response } from "express";
import { dadosValidos } from "../data/mock";
import { Logininterface } from "../interfaces/loginInterface";
import { gerartoken } from "../jwt/jwt";




export class Authcontroller{

    async login (req: Request, res: Response)  {
      const { email, senha } = req.body as Partial<Logininterface>;
    
      if(email === dadosValidos.email && senha === dadosValidos.senha){
          const idusuario = 18;
          const token = gerartoken(idusuario, "admin");

         return res.status(200).json({mensagem: "Login realizado com sucesso", token});
        }
      return res.status(401).json({ mensagem: "Email ou senha inválidos" });
    };
}
