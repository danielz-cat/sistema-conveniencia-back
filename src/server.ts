import express from "express";
import { dadosValidos, usuario } from "../src/data/mock"

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Ta funcionando");
});

app.get("/efetuarlogin", (requisicao, resposta) => {
  const usuario = {
    idade:40,
    nome:"jose",
    comida:"abacaxi"
  };
  return resposta.status(200).json(usuario)
});

app.post("/efetuarlogin/lgp", (req, res) => {
  const { email, senha } = req.body;

  if (email !== dadosValidos.email || senha !== dadosValidos.senha) {
    return res.status(401).json({
      mensagem: "Email ou senha invalidos"
    });
  }

  return res.status(200).json({
    mensagem: "Login efetuado com sucesso"
  });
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
//return res.status(200).json({mensagem:"VOCE DIGITOU "})
//put ou post
app.post("/listarUsuarios", (req, res) =>{
  const {codigo, nome, valor} = req.body;
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
