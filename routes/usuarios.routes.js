// back/routes/usuarios.routes.js

// Importamos Router de express
import { Router } from 'express';

// Importamos las funciones del controller de usuarios
import {registrarUsuario,loginUsuario,perfilUsuario} from '../controllers/usuarios.controller.js';
import { comprobarAuth } from '../middlewares/auth.middleware.js';

// Creamos un router
const router = Router();

// Cuando llegue un POST a usuarios/registro → ejecutar registrarUsuario
router.post('/registro', registrarUsuario);

// Cuando llegue un POST a usuarios/login → ejecutar loginUsuario
router.post('/login', loginUsuario);

// creamos la ruta perfilUser como prueba para ver si funciona auth
router.get('/perfil',comprobarAuth,perfilUsuario);



// Exportamos el router para usarlo en server.js
export default router;
