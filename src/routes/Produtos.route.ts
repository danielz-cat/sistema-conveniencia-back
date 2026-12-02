import { Router } from "express";
import { ProdutosController } from "../controllers/Produtos.controller";
import { middleware } from "../Middleware/Middleware";

const router = Router ();
const produtoscontroller = new ProdutosController();

router.get("/listar", produtoscontroller.listar);
router.get("/listar/:codigo", produtoscontroller.buscarProduto);
router.post("/cadastrar", middleware, produtoscontroller.cadastrar);

export default router;
