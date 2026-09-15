import jwt from "jsonwebtoken";
import 'dotenv/config';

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

