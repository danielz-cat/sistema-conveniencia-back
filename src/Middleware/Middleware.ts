import { Request, Response, NextFunction } from "express";
import { validarToken } from "../jwt/jwt";

export function middleware(req: Request, res: Response, proximafuncao: NextFunction) {
  const authorization = req.headers.authorization;

  if(!authorization){
    console.log("autorização não é valida");
    return res.status(401).json({mensagem: "Não autorizado"});
  }

  if(validarToken(authorization)){
    proximafuncao();

  }else{
    console.log("autorização não é valida");
    return res.status(401).json({mensagem: "Não autorizado"});
  }
 return;
}