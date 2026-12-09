import jwt from "jsonwebtoken";
import 'dotenv/config';

export enum Perfil {
  Admin = "admin",
  Usuario = "usuario",
}

export interface DadosToken {
  usuario: number;
  perfil: Perfil;
}

function obterSegredo(): string {
  const segredo = process.env.SENHA_JWT;
  if (!segredo) throw new Error("A variável de ambiente SENHA_JWT não está definida.");
  return segredo;
}

export function gerartoken(codigousuario: number | string, perfil: Perfil = Perfil.Usuario): string {
  return jwt.sign(
    { usuario: Number(codigousuario), perfil },
    obterSegredo(),
    { expiresIn: "1h" }
  );
}

export function validarToken(token: string): DadosToken | null {
  try {
    const dados = jwt.verify(token, obterSegredo());
    if (
      typeof dados === "string" ||
      typeof dados.usuario !== "number" ||
      (dados.perfil !== Perfil.Admin && dados.perfil !== Perfil.Usuario)
    ) {
      return null;
    }
    return { usuario: dados.usuario, perfil: dados.perfil };
  } catch {
    return null;
  }
}




