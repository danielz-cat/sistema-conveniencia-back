import express from "express";
import {dadosValidos, usuario} from "../src/data/mock"
import { retornointerface } from "./interfaces/retorno";

const app = express();
const PORT = 3000;

app.get("/", (req, res) => {
  res.send("Ta funcionando");
});

app.get("/efetuarlogin", (req, res) => {
  const{email, senha}:Login = req.body;

  const retorne:retornointerface => {
    
  }

  if(email != null &&
    email == dadosValidos.email){
     return res.status(200).json(usuario) 
    }
  
  return res.status(500).json("falha no login")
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
