import { Router } from "express";
import { ProdutosController } from "../controllers/Produtos.controller";
import { middleware } from "../Middleware/Middleware";

const router = Router ();
const produtoscontroller = new ProdutosController();

router.get("/listar", produtoscontroller.listar);
router.get("/listar/:codigo", produtoscontroller.buscarProduto);
router.post("/cadastrar", middleware, produtoscontroller.cadastrar);
router.put("/editar/:codigo", middleware, produtoscontroller.atualizar);
router.delete("/excluir/:codigo", middleware, produtoscontroller.deletar);
router.post("/vender", middleware, produtoscontroller.vender);
router.get("/vendas", middleware, produtoscontroller.listarVendas);
router.put("/vendas/:id/cancelar", middleware, produtoscontroller.cancelarVenda);

export default router;
