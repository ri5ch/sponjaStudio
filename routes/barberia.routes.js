import {  listar, unaBarberia, actualizarB } from "../controllers/barberia.controller.js";
import {Router} from 'express'; //funcion de express que nos permite organizar rlas rutas de nuestro serbidor expfress
import { comprobarAuth, esAdmin } from '../middlewares/auth.middleware.js';

const router=Router();

router.get('/',listar); //cuando hagan una solicitud a '/baberia' haz esta funcion 
router.get('/:id',unaBarberia);
router.put('/:id', comprobarAuth, esAdmin, actualizarB);

export default router;
