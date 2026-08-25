import express, { Router, NextFunction, Request, Response } from "express";
import { dadosValidos, usuario } from "../src/data/mock";
import { Login } from "./interfaces/login";
import { retornoInterface } from "./interfaces/retorno";
import produtosRouter from "./routes/Produtos.route";
import 'dotenv/config';
import jwt from "jsonwebtoken";

const app = express();
const PORT = process.env.PORTA ?? 8080;
const SENHA = process.env.SENHA_JWT as string;

export function gerartoken(codigousuario: number){
  const token = jwt.sign(
    {
      usuario: codigousuario
    },
    SENHA,
    {
      expiresIn: "1h"
    }
  );

  return token;
}

export function validarToken(token: string) {
  let retorno = false;

try {
  const dados = jwt.verify(token, SENHA, );
  retorno = dados.usuario > 0;

}catch(){
  console.log("Token inválido");
}

  return retorno;
}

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

}

app.get("/", (req, res) => {
  res.send("Ta funcionando");
});
app.use(express.json());
app.use("/autentificacao", Router)
app.use("/produtos", produtosRouter);


//delete ou get
app.get("/listarusuarios{/:codigo}", (req, res) =>{
  const codigo = req.params.codigo;

  let encontrei;
  for (let busca of usuario){
    if(busca.codigo == Number(codigo)){
      encontrei = busca;
    }
  }
  return res.status(200).json(encontrei);
});
//put ou post
app.post("/listarUsuarios", (req, res) =>{
  const {codigo, nome, valor} = req.body;
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
