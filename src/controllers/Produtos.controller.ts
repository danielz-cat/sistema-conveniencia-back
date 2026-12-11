import { Request, Response } from "express";
import { Produtos } from "../interfaces/produtos";
import { ProdutosService } from "../services/Produtos.Service";

const produtosService = new ProdutosService()
export class ProdutosController {

    async listar(req: Request, res: Response) {
        const produtos = await produtosService.listar();
        return res.status(200).json(produtos);
    }

    async buscarProduto(req: Request, res: Response) {
        const codigo = Number(req.params.codigo);
        const produto = await produtosService.buscarProduto(codigo);
        if (!produto) return res.status(404).json({ mensagem: "Produto não encontrado" });
        return res.status(200).json(produto);
    }

    async cadastrar(req: Request, res: Response) {
        const produto: Produtos = req.body;
        const retorno = await produtosService.cadastrar(produto);
        return res.status(201).json(retorno);
    }

    async atualizar(req: Request, res: Response) {
        const codigo = Number(req.params.codigo);
        const produto = await produtosService.atualizar(codigo, req.body);
        if (!produto) return res.status(404).json({ mensagem: "Produto não encontrado" });
        return res.status(200).json(produto);
    }

    async deletar(req: Request, res: Response) {
        const codigo = Number(req.params.codigo);
        const deletado = await produtosService.deletar(codigo);
        if (!deletado) return res.status(404).json({ mensagem: "Produto não encontrado" });
        return res.status(204).send();
    }

    async vender(req: Request, res: Response) {
        try {
            const itens = req.body.itens as Array<{ codigo: number; quantidade: number }>;
            const venda = await produtosService.vender(itens);
            return res.status(201).json({ mensagem: "Venda realizada com sucesso", ...venda });
        } catch (erro) {
            return res.status(400).json({
                mensagem: erro instanceof Error ? erro.message : "Erro ao realizar venda",
            });
        }
    }

    async listarVendas(req: Request, res: Response) {
        const vendas = await produtosService.listarVendas();
        return res.status(200).json(vendas);
    }

    async cancelarVenda(req: Request, res: Response) {
        try {
            const venda = await produtosService.cancelarVenda(Number(req.params.id));
            if (!venda) return res.status(404).json({ mensagem: "Venda não encontrada" });
            return res.status(200).json(venda);
        } catch (erro) {
            return res.status(400).json({
                mensagem: erro instanceof Error ? erro.message : "Erro ao cancelar venda",
            });
        }
    }
}


