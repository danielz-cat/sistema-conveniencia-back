import express from "express";
import {usuario} from "../src/data/mock"

const app = express();
const PORT = 3000;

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

//delete ou get
app.get("/listarusuarios{/:codigo}", (req, res) =>{
  const codigo = req.params.codigo;

    //if (codigo == null || codigo == "") {
    //return res.status(200).json(usuario)
 // }

  //for (let i = 0; i < usuario.length; i++) {
    // if (usuario[i].codigo === Number(codigo)){
      //return res.status(200).json(usuario[i]);
     //}
  //}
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
