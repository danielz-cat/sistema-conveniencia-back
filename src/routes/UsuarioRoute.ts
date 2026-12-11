import { Router } from "express"; 
import { UsuarioController } from "../controllers/UsuarioController";
import { middleware } from "../Middleware/Middleware";

const router = Router();
const Controller = new UsuarioController();
router.post("/salvar", Controller.salvar);
router.get("/listar", middleware, Controller.listar);
router.put("/editar/:id", middleware, Controller.atualizar);
router.delete("/excluir/:id", middleware, Controller.deletar);

export default router;
