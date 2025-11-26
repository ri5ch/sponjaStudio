import {Router} from 'express';
import { cancelarCitaUser, citaNueva, citas, listarCitasUsuaurio ,cancelarCitaAdmin,citasPorFecha} from '../controllers/citas.controller.js';
import { comprobarAuth , esAdmin} from '../middlewares/auth.middleware.js';
const router=Router();

router.get('/',comprobarAuth,esAdmin,citas);
router.post('/',comprobarAuth,citaNueva);
router.get('/mis-citas',comprobarAuth,listarCitasUsuaurio);
// cancelar cita como usuario normal (solo puede cancelar las suyas)
router.patch("/:id/cancelar", comprobarAuth, cancelarCitaUser);

// cancelar cita como admin (puede cancelar cualquiera)
router.patch("/:id/cancelar-admin", comprobarAuth, esAdmin, cancelarCitaAdmin);
// admin - obtener las citas de una fecha concreta
router.get("/admin/:fecha", comprobarAuth, esAdmin, citasPorFecha);




export default router;