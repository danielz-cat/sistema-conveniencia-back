import express, { Router } from "express";
import { dadosValidos, usuario } from "../src/data/mock";
import { Login } from "./interfaces/login";
import { retornoInterface } from "./interfaces/retorno";

const app = express();
const PORT = 3000;

app.get("/", (req, res) => {
  res.send("Ta funcionando");
});
app.use(express.json());
app.use("/autentificacao", Router)

app.get("/efetuarlogin/2", (req, res) => {
  const usuario ={
    idade: 20,
    usuario: "daniel",
    comida: "batata"
  };

  return res.status(200).json(usuario);
});

//delete ou get
app.get("/listarusuarios{/:codigo}", (req, res) =>{
  const codigo = req.params.codigo;

  let encontrei;
  for (let busca of usuario){
    if(busca.codigo == Number(codigo)){
      encontrei = busca;
    }
  }
  return res.status(200).json(encontrei);
});
//put ou post
app.post("/listarUsuarios", (req, res) =>{
  const {codigo, nome, valor} = req.body;
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
