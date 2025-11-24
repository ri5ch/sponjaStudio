// back/models/citas.model.js

import pool from '../config/db.js'; // importamos pool que es la conexión con la bbdd

// función para listar todas las citas (más adelante será solo admin)
export async function listarCitas() {
  try {
    const sql = 'SELECT * FROM citas';
    const [result] = await pool.query(sql);
    return result;  
  } catch (error) {
    console.error('error al seleccionar las citas', error);
    throw error;   
  }
}

// función para crear una cita sin lógica pro
export async function crearCita({ id_usuario, id_servicio, fecha, hora_inicio, hora_fin }) {
  try {
    const sql = `
      INSERT INTO citas (id_usuario, id_servicio, fecha, hora_inicio, hora_fin, estado)
      VALUES (?, ?, ?, ?, ?, 'pendiente')
    `;

    const [result] = await pool.query(sql, [
      id_usuario,
      id_servicio,
      fecha,
      hora_inicio,
      hora_fin
    ]);

    // devolvemos el id de la cita creada
    return result.insertId;

  } catch (error) {
    console.error('error al crear la cita', error);
    throw error;
  }
}
