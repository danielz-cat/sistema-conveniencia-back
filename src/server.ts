import express from "express";
import produtosRouter from "./routes/Produtos.route";
import 'dotenv/config';
import Authroute from "./routes/Authroute";
import cors from "cors";
import usuarioRouter from "./routes/UsuarioRoute";
import { bancoDados } from "./database/poll";

const app = express();
const PORT = process.env.PORTA ?? 3000;
const SENHA = process.env.SENHA_JWT as string;

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ],
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
)
app.use(express.json());

app.use("/autentificacao", Authroute); 
app.use("/usuario", usuarioRouter);
app.use("/produtos", produtosRouter);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);

  async function testarConexao() {
    try {
      await bancoDados.query("SELECT 1");
      console.log("Conexão com o banco realizada com sucesso");
    } catch (erro) {
      console.error("Erro ao conectar ao banco de dados:", erro);
    }
  }

  testarConexao();
});

