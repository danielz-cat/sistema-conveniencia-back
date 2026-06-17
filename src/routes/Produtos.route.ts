import { Router } from "express";
import { ProdutosController } from "../controllers/Produtos.controller";

const router = Router ();
const produtoscontroller = new ProdutosController();

router.get("/listar", produtoscontroller.listar);
router.get("/listar/:codigo", produtoscontroller.buscarPorCodigo);
router.post("/cadastrar", produtoscontroller.cadastrar);

export default router;
