import { Request, Response } from "express";
import { UsuarioService} from "../services/UsuarioService";

const service = new UsuarioService();

export class UsuarioController {
  async salvar(req: Request, res: Response) {
    const {nome} = req.body;
    if (nome != null || nome != "") {
        return res.status(200).json(await service.salvar(nome));
    }else{
        return res.status(400).json({mensagem: "Erro ao salvar usuario!"});
        }
    }
}