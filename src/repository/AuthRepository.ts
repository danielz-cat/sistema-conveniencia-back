import { bancoDados } from "../database/poll";

export async function buscarusuario() {
   const { rows } = await bancoDados.query('select id_usuario, from tb_usuario');
    return rows;

}    