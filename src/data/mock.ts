import { Produtos } from "../interfaces/produtos";

export const usuario = [
{   codigo: 1, 
    nome: "daniel", 
    idade: 19, 
    email: "daniel@gmail.com",
    senha: "294"
}, 
{   codigo: 2, 
    nome: "text", 
    idade: 1, 
    email: "text@gmail.com",
    senha: "492"
}
];
module.exports = {usuario};
export const dadosValidos = {
    email: "daniel@gmail.com",
    senha: "222"
}

export const produtos:Produtos[] = [
    {
        codigo: 1,
        nome: "Coca-Cola",
        valor: 8.5,
        quantidade: 10
    },
    {
        codigo: 2,
        nome: "Salgadinho",
        valor: 6,
        quantidade: 15
    }
];

