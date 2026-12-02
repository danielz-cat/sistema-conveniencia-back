import { Request, Response, NextFunction } from "express";
import { validarToken } from "../jwt/jwt";

export function middleware(req: Request, res: Response, proximafuncao: NextFunction) {
  const authorization = req.headers.authorization?.replace(/^Bearer\s+/i, "");

  if(!authorization){
    console.log("autorizaÃ§Ã£o nÃ£o Ã© valida");
    return res.status(401).json({mensagem: "NÃ£o autorizado"});
  }

  if(validarToken(authorization)?.perfil === "admin"){
    proximafuncao();

  }else{
    console.log("autorizaÃ§Ã£o nÃ£o Ã© valida");
    return res.status(401).json({mensagem: "NÃ£o autorizado"});
  }
 return;
}
