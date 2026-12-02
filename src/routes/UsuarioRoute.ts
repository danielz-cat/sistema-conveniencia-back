import { Router } from "express"; 
import { UsuarioController } from "../controllers/UsuarioController";
import { middleware } from "../Middleware/Middleware";

const router = Router();
const Controller = new UsuarioController();
router.post("/salvar", middleware, Controller.salvar);

export default router;
