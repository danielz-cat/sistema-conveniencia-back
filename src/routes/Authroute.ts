import { Router } from "express";
import { Authcontroller } from "../controllers/Auth.controller";

const router = Router ();
const authcontroler = new Authcontroller();

router.get("/efetuarlogin", authcontroler.login );

export default Router;
 