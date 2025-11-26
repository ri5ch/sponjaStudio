// back/models/barberia.model.js
import pool from '../config/db.js';

export async function listarBarberias() {
  try {
    const sql = 'SELECT * FROM barberia';
    const [result] = await pool.query(sql);
    return result;
  } catch (error) {
    console.error('error al recibir la lista de barberias', error);
    throw error;
  }
}

export async function traerBarberia({ id }) {
  try {
    const sql = 'SELECT * FROM barberia WHERE id = ?';
    const [result] = await pool.query(sql, [id]);

    if (result.length === 0) return null; // si no hay barberia con ese id
    return result[0];
  } catch (error) {
    console.error('error al recibir una barberia', error);
    throw error;
  }
}

// ACTUALIZAR una barberia
export async function actualizarBarberia({
  id,
  nombre,
  descripcion,
  direccion,
  telefono,
  email,
  imagen_principal,
  horario_apertura,
  horario_cierre,
  dias_abiertos
}) {
  try {
    const sql = `
      UPDATE barberia
      SET nombre = ?, descripcion = ?, direccion = ?, telefono = ?, email = ?,
          imagen_principal = ?, horario_apertura = ?, horario_cierre = ?, dias_abiertos = ?
      WHERE id = ?
    `;

    const [result] = await pool.query(sql, [
      nombre,
      descripcion,
      direccion,
      telefono,
      email,
      imagen_principal,
      horario_apertura,
      horario_cierre,
      dias_abiertos,
      id
    ]);

    // devolvemos cuántas filas se han actualizado (0 o 1)
    return result.affectedRows;
  } catch (error) {
    console.error('error al actualizar la barberia en la bdd', error);
    throw error;
  }
}

// ahora vamos a hacer una consuta para obrtene rel hoarurio:

export async function obtenerHorarioBarberia() {
  try {
    const sql = `SELECT horario_apertura, horario_cierre FROM barberia LIMIT 1`;//ya que solo tenemos la barberia de pablo no vamos a crear mas ya que es personal pero podriamos añadirlsa
    const [result]= await pool.query(sql);
    return result[0];
  } catch (error) {
    console.error('error al seleccionar horario de la barberia',error);
    throw error;
  }

}