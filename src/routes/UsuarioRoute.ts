import { Router } from "express"; 
import { UsuarioController } from "../controllers/UsuarioController";

const router = Router();
const Controller = new UsuarioController();
router.post("/salvar", Controller.salvar);

export default router;