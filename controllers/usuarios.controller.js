// controllers/usuarios.controller.js

// Importamos bcrypt para cifrar y comprobar contraseñas
import bcrypt from 'bcryptjs';

// Importamos helper para generar tokens JWT
import { generarToken } from '../helpers/jwt.js';

// Importamos funciones del MODEL de usuarios (acceso a la BD)
import {encontrarUsuarioPorEmail,crearUsuario} from '../models/usuarios.model.js';

// yo ya tengo el middleaware creado que me permite acceder o no a los siitios inddentificados ahora necesito 
// hacer quel controller haga el buscar la ruta y llamar con exoress, no necesuto models porque no tengo ninguna cosulta sql


export async function perfilUsuario(req, res) {
  try {
    // el middleware comprobarAuth ha añadido req.usuario = { id, rol }
    const id = req.usuario.id;
    const rol = req.usuario.rol;

    const datosUser = { id, rol };

    // 200 -> OK (todo ha ido bien, devolvemos datos)
    return res.status(200).json({
      ok: true,
      mensaje: "datos del perfil enviados correctamente",
      usuario: datosUser
    });
  } catch (error) {
    console.error('Error en perfilUsuario:', error);

    // 500 -> error interno del servidor
    return res.status(500).json({
      ok: false,
      mensaje: "error al enviar los datos del perfil del user"
    });
  }
}

/**
 * CONTROLADOR: registrarUsuario
 * Ruta: POST /api/usuarios/registro
 */
export async function registrarUsuario(req, res) {
  try {
    // 1. Datos que manda el frontend en el body
    const { nombre, email, contraseña } = req.body;

    // 2. Validación básica
    if (!nombre || !email || !contraseña) {
      return res.status(400).json({
        ok: false,
        mensaje: 'nombre, email y contraseña son obligatorios'
      });
    }

    // 3. Comprobar si ya existe un usuario con ese email
    const usuarioExistente = await encontrarUsuarioPorEmail(email);

    if (usuarioExistente) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Ya existe un usuario con ese email'
      });
    }

    // 4. Cifrar la contraseña
    const salt = await bcrypt.genSalt(10);
    const contraseñaHash = await bcrypt.hash(contraseña, salt);

    // 5. Forzamos que todos los registros por API sean clientes
    const rolFinal = 'cliente';

    // 6. Crear el usuario en la base de datos , hacemos el inseert en la bdd llamamdno a crearusuario
    const nuevoId = await crearUsuario({
      nombre,
      email,
      contraseñaHash,
      rol: rolFinal
    });

    // 7. Construimos objeto usuario sin contraseña que utilizaremos en el front
    const nuevoUsuario = {
      id: nuevoId,
      nombre,
      email,
      rol: rolFinal
    };

    // 8. Generamos token JWT (incluye id y rol)
    const token = generarToken(nuevoUsuario);

    // 9. Devolvemos respuesta al frontend
    return res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado correctamente',
      usuario: nuevoUsuario,
      token
    });
  } catch (error) {
    console.error('Error en registrarUsuario:', error);

    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno en el registro'
    });
  }
}


/**
 * CONTROLADOR: loginUsuario
 * Ruta: POST /api/usuarios/login
 */
export async function loginUsuario(req, res) {
  try {
    // 1. Datos que manda el frontend
    const { email, contraseña } = req.body;

    // 2. Validar que llegaron ambos campos
    if (!email || !contraseña) {
      return res.status(400).json({
        ok: false,
        mensaje: 'email y contraseña son obligatorios'
      });
    }

    // 3. Buscar usuario por email en la BD
    const usuario = await encontrarUsuarioPorEmail(email);

    // Si no existe ese email en la BD → credenciales incorrectas
    if (!usuario) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Credenciales incorrectas'
      });
    }

    // 4. Comprobar la contraseña enviada con la cifrada en BD
    const contraseñaValida = await bcrypt.compare(
      contraseña,
      usuario.contraseña_hash
    );

    if (!contraseñaValida) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Credenciales incorrectas'
      });
    }

    // 5. Construimos un objeto sin la contraseña
    const usuarioSinPassword = {
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    };

    // 6. Generamos token JWT
    const token = generarToken(usuarioSinPassword);

    // 7. Respondemos al frontend
    return res.json({
      ok: true,
      mensaje: 'Login correcto',
      usuario: usuarioSinPassword,
      token
    });
  } catch (error) {
    console.error('Error en loginUsuario:', error);

    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno en el login'
    });
  }
}
