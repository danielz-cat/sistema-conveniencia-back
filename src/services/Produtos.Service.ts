import { Produtos } from "../interfaces/produtos";
import { ProdutosRepository } from "../repository/ProdutosRepository";

export class ProdutosService {
    private repository = new ProdutosRepository();

    listar() {
        return this.repository.buscarTodos();
    }

    buscarProduto(codigo: number) {
        return this.repository.buscarPorId(codigo);
    }
    
    cadastrar(produto: Produtos) {
        return this.repository.salvar({
            codigo: produto.codigo,
            nome: produto.nome,
            valor: produto.valor,
            quantidade: produto.quantidade,
        });
    }

    atualizar(codigo: number, produto: Partial<Produtos>) {
        return this.repository.atualizar(codigo, {
            nome: produto.nome,
            valor: produto.valor,
            quantidade: produto.quantidade,
        });
    }

    deletar(codigo: number) {
        return this.repository.deletar(codigo);
    }

    vender(itens: Array<{ codigo: number; quantidade: number }>) {
        if (!Array.isArray(itens) || itens.length === 0) {
            throw new Error("Informe pelo menos um item");
        }
        return this.repository.registrarVenda(itens);
    }

    listarVendas() {
        return this.repository.listarVendas();
    }

    cancelarVenda(id: number) {
        return this.repository.cancelarVenda(id);
    }
}
