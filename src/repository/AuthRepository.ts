import { bancoDados } from "../database/poll";

export async function buscarusuario() {
   const { rows } = await bancoDados.query('SELECT ID_usuario FROM tb_usuario');
    return rows;

}    