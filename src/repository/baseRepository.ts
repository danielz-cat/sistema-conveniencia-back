
interface IEntidade {
  id: number;
}

class RepositorioBase<T extends IEntidade> {
  private tabela: string;

  constructor(tabela: string) {
    this.tabela = tabela;
  }

  async buscarPorId(id: number): Promise<T | null> {
    const res = await pool.query<T>(
      `SELECT * FROM ${this.tabela} WHERE id = $1`,
      [id]
    );
    return res.rows[0] ?? null;
  }

  async listarTodos(): Promise<T[]> {
    const res = await pool.query<T>(`SELECT * FROM ${this.tabela}`);
    return res.rows;
  }

  async deletar(id: number): Promise<boolean> {
    const res = await pool.query(
      `DELETE FROM ${this.tabela} WHERE id = $1`, [id]
    );
    return (res.rowCount ?? 0) > 0; // true se deletou algo
  }
}

interface IUsuario extends IEntidade {
  nome:  string;
  email: string;
  role:  Role;
}

interface IProduto extends IEntidade {
  nome:  string;
  preco: number;
  estoque: number;
}

class UsuarioRepositorio extends RepositorioBase<IUsuario> {
  constructor() { super('usuarios'); }

 
  async buscarPorEmail(email: string): Promise<IUsuario | null> {
    const res = await pool.query<IUsuario>(
      'SELECT * FROM usuarios WHERE email = $1', [email]
    );
    return res.rows[0] ?? null;
  }
}

class ProdutoRepositorio extends RepositorioBase<IProduto> {
  constructor() { super('produtos'); }

  async buscarEmEstoque(): Promise<IProduto[]> {
    const res = await pool.query<IProduto>(
      'SELECT * FROM produtos WHERE estoque > 0'
    );
    return res.rows;
  }
}


const usuarioRepo = new UsuarioRepositorio();
const produtoRepo = new ProdutoRepositorio();

const usuario = await usuarioRepo.buscarPorId(1); 
const produto  = await produtoRepo.buscarPorId(5); 

console.log(usuario?.email);   
console.log(produto?.preco);   
console.log(produto?.email);   
  }
}


