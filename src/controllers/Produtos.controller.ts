import { Request, Response } from "express";
import { Produtos } from "../interfaces/produtos";
import { ProdutosService } from "../services/Produtos.Service";

const produtosService = new ProdutosService()
export class ProdutosController {

    listar(req: Request, res: Response) {
        const produtos = produtosService.listar();

        return res.status(200).json(produtos);
    }

    buscarProduto(req: Request, res: Response) {
        const codigo = Number(req.params.codigo);
        const produto = produtosService.buscarProduto(codigo);

        return res.status(200).json(produto);
    }

    cadastrar(req: Request, res: Response) {
        const produto: Produtos = req.body;
        const retorno = produtosService.cadastrar(produto);

        return res.status(201).json(retorno);
    }
}

/* buscarprodutopordescricao(pesquisa:anny):produtointerface[]{

let encontrei:produto interface | null = null;
for(let p of produtos){
if(pesquisa == p.descricao){
    encontrei = p;
    } 
    }
    return [encontrei];
    }
*/

