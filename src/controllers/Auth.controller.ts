import { Request, Response } from "express";
import { Logininterface } from "../interfaces/loginInterface";
import { gerartoken, Perfil } from "../jwt/jwt";
import { UsuarioRepository } from "../repository/UsuarioRepository";

const repository = new UsuarioRepository();

export class Authcontroller{

    async login (req: Request, res: Response)  {
      const email = req.body.email ?? req.body.login;
      const { senha } = req.body as Partial<Logininterface>;

      if (!email || !senha) {
        return res.status(400).json({ mensagem: "Email e senha são obrigatórios" });
      }

      const usuario = await repository.buscarPorEmail(email);
      if (!usuario || usuario.senha !== senha) {
        return res.status(401).json({ mensagem: "Email ou senha inválidos" });
      }

      const perfil = usuario.perfil === "Administrador" ? Perfil.Admin : Perfil.Usuario;
      const token = gerartoken(usuario.id, perfil);
      return res.status(200).json({ mensagem: "Login realizado com sucesso", token });
    };
}
