import { UsuarioRepository } from "../repository/UsuarioRepository";

const repository =  new UsuarioRepository();

export class UsuarioService {
    async salvar(dados: { nome: string; email: string; senha: string }) {
        const existe = await repository.validarNomeUsuario(dados.nome);
        if (existe) throw new Error("Usuario já existe!");

        return repository.salvar(dados);
    }

    async atualizar(id: number, dados: { nome?: string; email?: string; senha?: string }) {
        return repository.atualizar(id, dados);
    }

    async deletar(id: number) {
        return repository.deletar(id);
    }

    listar() {
        return repository.buscarTodos();
    }
}