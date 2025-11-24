// back/helpers/jwt.js
import jwt from 'jsonwebtoken';

// Genera un token JWT a partir de los datos del usuario
export function generarToken(usuario) {
  const payload = {
    id: usuario.id,
    rol: usuario.rol
  };

  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '8h';

  return jwt.sign(payload, secret, { expiresIn });
}
