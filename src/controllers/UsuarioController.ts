import { Request, Response } from "express";
import { UsuarioService} from "../services/UsuarioService";

const service = new UsuarioService();

export class UsuarioController {
  async salvar(req: Request, res: Response) {
    const { nome, name, email, login, senha } = req.body;
    const dados = {
      nome: nome ?? name,
      email: email ?? login,
      senha,
    };

    if (!dados.nome || !dados.email || !dados.senha) {
      return res.status(400).json({ mensagem: "Nome, email e senha são obrigatórios" });
    }

    try {
      return res.status(201).json(await service.salvar(dados));
    } catch (erro) {
      return res.status(409).json({
        mensagem: erro instanceof Error ? erro.message : "Erro ao salvar usuario",
      });
    }
  }

  async listar(req: Request, res: Response) {
    return res.status(200).json(await service.listar());
  }

  async atualizar(req: Request, res: Response) {
    const id = Number(req.params.id);
    const usuario = await service.atualizar(id, req.body);
    if (!usuario) return res.status(404).json({ mensagem: "Usuario não encontrado" });
    return res.status(200).json(usuario);
  }

  async deletar(req: Request, res: Response) {
    const id = Number(req.params.id);
    const deletado = await service.deletar(id);
    if (!deletado) return res.status(404).json({ mensagem: "Usuario não encontrado" });
    return res.status(204).send();
    }
}