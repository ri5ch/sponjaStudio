import pool from '../config/db.js';

// como son consultas a la base de datos queremos que sean asincronas es decir con await sync para que en vez de que 
// cargue nos devuelva la promesa se espere hasta devolvernos el resultado de la consukta


/**
 * Inserta un usuario nuevo en la base de datos.
 * Devuelve el id recién creado.
 */
export async function crearUsuario({ nombre, email, contraseñaHash, rol }) {
  try {
    const sql = `
      INSERT INTO usuarios (nombre, email, contraseña_hash, rol)
      VALUES (?, ?, ?, ?)
    `;

    // Ejecutamos consulta con valores
    const [resultado] = await pool.query(sql, [
      nombre,
      email,
      contraseñaHash,
      rol
    ]);

    // Devolvemos el ID del usuario creado
    return resultado.insertId;

  } catch (error) {
    console.error("Error en crearUsuario:", error);
    throw error;  // lo enviamos al controller
  }
}


/**
 * Busca un usuario por email.
 * Devuelve:
 *  - el usuario (objeto) si existe
 *  - null si no existe
 */
export async function encontrarUsuarioPorEmail(email) {
  try {
    const sql = `SELECT * FROM usuarios WHERE email = ?`;

    const [rows] = await pool.query(sql, [email]);

    if (rows.length === 0) return null;

    return rows[0];

  } catch (error) {
    console.error("Error en encontrarUsuarioPorEmail:", error);
    throw error;
  }
}
