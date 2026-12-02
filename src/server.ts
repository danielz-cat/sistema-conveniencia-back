import express, { Router, NextFunction, Request, Response } from "express";
import { dadosValidos, usuario } from "../src/data/mock";
import { Login } from "./interfaces/loginInterface";
import { retornoInterface } from "./interfaces/retorno";
import produtosRouter from "./routes/Produtos.route";
import 'dotenv/config';
import jwt from "jsonwebtoken";
import { validarToken } from "./jwt/jwt";
import Authroute from "./routes/Authroute";
import cors from "cors";
import usuarioRouter from "./routes/UsuarioRoute";

const app = express();
const PORT = process.env.PORTA ?? 3000;
const SENHA = process.env.SENHA_JWT as string;

app.use(
  cors({
    origin: "http://localhost:5173",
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
});

