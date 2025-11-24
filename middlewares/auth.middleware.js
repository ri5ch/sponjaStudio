// back/middlewares/auth.middleware.js

// vamos a crear un middleware que se encargara de hacer las comprobaciones de auth 
// permitiéndonos reutilizar las verificaciones y no tener que repetir el código de acceso usuario
// en gran parte del proyecto

// importamos jwt que nos permitirá trabajar con tokens JWT (verificarlos, leer su contenido, etc.)
import jwt from 'jsonwebtoken';

// crearemos una función que nos permitirá saber si el usuario está logeado
// esta función es un MIDDLEWARE: se ejecuta ANTES del controller
export function comprobarAuth(req, res, next) { 
  try {
    // 1) recibimos mediante req la cabecera en la que nos debería de enviar el auth (es decir, el token)
    //    el frontend enviará algo así: Authorization: "Bearer el_token_aqui"
    const authHeader = req.headers.authorization;

    // 2) comprobamos si NO ha enviado la cabecera Authorization
    //    si no hay authHeader, significa que no nos ha mandado el token
    if (!authHeader) {
      return res.status(401).json({
        ok: false,
        mensaje: 'Token no enviado'
      });
    }

    // 3) si sí la ha enviado, separamos el header con la función split
    //    esto nos permite separar la cabecera por espacios. Ejemplo:
    //    "Bearer abc.def.ghi" -> ["Bearer", "abc.def.ghi"]
    const parts = authHeader.split(' ');

    // comprobamos que tenga exactamente 2 partes y que la primera sea 'Bearer'
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      return res.status(401).json({
        ok: false,
        mensaje: 'Formato de token inválido'
      });
    }

    // 4) una vez separado, obtenemos solo el token (la segunda parte del array)
    //    aquí tenemos solo el token sin la palabra "Bearer"
    const token = parts[1];

    // 5) ahora queremos comprobar si el token obtenido es válido
    //    para eso usamos la misma clave secreta que definimos en .env
    const secret = process.env.JWT_SECRET;

    // jwt.verify:
    //  - comprueba que el token está bien firmado con nuestra clave
    //  - comprueba que no ha expirado
    //  - si todo va bien, nos devuelve el "payload" (los datos que metimos al generarlo)
    const payload = jwt.verify(token, secret);

    // 6) AQUÍ VIENE LA PARTE IMPORTANTE QUE NO SE ENTENDÍA:
    //
    // cuando generamos el token en el login/registro, metimos dentro un objeto "payload" con los datos:
    // por ejemplo: { id: usuario.id, rol: usuario.rol }
    //
    // al hacer jwt.verify, recuperamos ese objeto (payload) que tiene los datos del usuario.
    //
    // en vez de enviar esto al usuario con res.send (que no tiene sentido en un middleware),
    // lo que hacemos es GUARDAR estos datos en req.usuario
    //
    // ¿Por qué en req y no en res?
    // - req es el objeto de la petición que viaja por todos los middlewares y controllers
    // - si guardamos los datos en req.usuario, el controller que venga después podrá leerlos
    //
    // ejemplo: en el controller podremos usar: req.usuario.id o req.usuario.rol
    req.usuario = {
      id: payload.id,
      rol: payload.rol
    };

    // 7) MUY IMPORTANTE:
    //    como este es un middleware, si todo ha ido bien NO devolvemos respuesta aquí.
    //    en su lugar llamamos a next() para decirle a Express:
    //    "la autenticación está correcta, puedes seguir con el siguiente paso (otro middleware o el controller final)"
    return next();

  } catch (error) {
    console.error('Error en comprobarAuth:', error);

    // si hay cualquier error (token inválido, expirado, mal formateado, etc.),
    // devolvemos un 401 indicando que el token no es válido o ha expirado
    return res.status(401).json({
      ok: false,
      mensaje: 'Token inválido o expirado'
    });
  }
}


export function esAdmin(req, res, next) {
  try {
    // req.usuario viene del middleware comprobarAuth
    if (!req.usuario) {
      return res.status(401).json({
        ok: false,
        mensaje: 'No autorizado: primero debes estar autenticado'
      });
    }

    // Si el rol NO es admin → acceso denegado
    if (req.usuario.rol !== 'admin') {
      return res.status(403).json({
        ok: false,
        mensaje: 'Acceso denegado: se requiere rol de administrador'
      });
    }

    // Todo correcto → continuar
    next();

  } catch (error) {
    console.error('Error en esAdmin:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'Error interno en la verificación de administrador'
    });
  }
}