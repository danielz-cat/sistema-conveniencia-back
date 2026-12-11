import { Request, Response, NextFunction } from "express";
import { validarToken } from "../jwt/jwt";

export function middleware(req: Request, res: Response, proximafuncao: NextFunction) {
  const authorization = req.headers.authorization?.replace(/^Bearer\s+/i, "");

  if(!authorization){
    console.log("autorizacao invalida");
    return res.status(401).json({mensagem: "Nao autorizado"});
  }

  if(validarToken(authorization)?.perfil === "admin"){
    proximafuncao();

  }else{
    console.log("autorizacao invalida");
    return res.status(401).json({mensagem: "Nao autorizado"});
  }
 return;
}
