import {Router} from 'express';
import { citaNueva, citas } from '../controllers/citas.controller.js';
import { comprobarAuth } from '../middlewares/auth.middleware.js';
const router=Router();

router.get('/',citas);
router.post('/',comprobarAuth,citaNueva);
export default router;