import { produtos } from "../data/mock";
import { Produtos } from "../interfaces/produtos";

export class ProdutosService {
    listar(){
        return produtos
    }

    buscarPorCodigo(codigo: number){
        const produto = produtos.find((produto) => produto.codigo === codigo);
        
        if(!produto){
            return{ mensagem: "produto nao encontrado"};
        }
        return produto;
    }
    
    cadastrar(produto: Produtos){
        produtos.push(produto);
        
        return { mensagem:"produto cadastrado com sucesso", produto};
    }
}
