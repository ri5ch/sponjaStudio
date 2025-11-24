// servicios.routes.js
import { Router } from "express";
import { actualizar, crear, eliminar, listarServicios, obtenerServicio } from "../controllers/servicios.controller.js";
import { comprobarAuth, esAdmin } from "../middlewares/auth.middleware.js";

const router = Router();


router.post('/', comprobarAuth, esAdmin, crear);       // crear servicio (solo admin)
router.get('/', listarServicios);                      // listar servicios (público)
router.get('/:id', obtenerServicio);                   // obtener un servicio (público)

router.delete('/:id', comprobarAuth, esAdmin, eliminar);  // eliminar (solo admin)
router.put('/:id', comprobarAuth, esAdmin, actualizar);   // actualizar (solo admin)

export default router;
