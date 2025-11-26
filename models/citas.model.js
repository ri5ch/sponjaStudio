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

// funcion para obtener una cita por su id
export async function obtenerCitaPorId(id_cita) {
  try {
    const sql = `SELECT * FROM citas WHERE id = ?`;
    const [rows] = await pool.query(sql, [id_cita]);

    if (rows.length === 0) return null;
    return rows[0];
  } catch (error) {
    console.error("Error en obtenerCitaPorId:", error);
    throw error;
  }
}

// obtener las citas que tiene un usuario en concreto 
export async function obtenerCitasDeUsuario(id_usuario) {
  try {
    const sql = `
      SELECT
        c.id,                
        c.fecha,              
        c.hora_inicio,     
        c.hora_fin,       
        c.estado,          
        s.nombre AS servicio_nombre,  
        s.duracion_minutos,        
        s.precio                
      FROM citas c
      INNER JOIN servicios s ON c.id_servicio = s.id
      WHERE c.id_usuario = ?
      ORDER BY c.fecha DESC, c.hora_inicio DESC
    `;

    const [rows] = await pool.query(sql, [id_usuario]);
    return rows;
  } catch (error) {
    console.error("Error en obtenerCitasDeUsuario:", error);
    throw error;
  }
}

// vamos a comprobar si hay una cita creada en la fecha y h que esta el client intentando crear una cita
export async function existeCitaEnRango({ fecha, hora_inicio, hora_fin }) {
  try {
    // Buscamos citas en la misma fecha
    // que NO estén canceladas
    // y que el horario se solape con el nuevo
    const sql = `
      SELECT id
      FROM citas
      WHERE fecha = ?
        AND estado NOT IN ('cancelada_por_usuario', 'cancelada_por_barberia')
        AND hora_inicio < ?
        AND hora_fin > ?
      LIMIT 1
    `;

    const [result] = await pool.query(sql, [
      fecha,
      hora_fin,
      hora_inicio
    ]);

    //Si hay algun elemento, significa que hay una cita chocando
    return result.length > 0;

  } catch (error) {
    console.error("Error en existeCitaEnRango:", error);
    throw error;
  }
}
// Vamos a actulizar el estado de una cita ya creada
export async function actualizarEstadoCita(id_cita, nuevoEstado) {
  try {
    const sql = `UPDATE citas SET estado = ? WHERE id = ?`;

    // pasamos primero el nuevo estado y luego el id
    const [result] = await pool.query(sql, [nuevoEstado, id_cita]);

    return result.affectedRows; // 0 = no se actualizó, 1 = OK
  } catch (error) {
    console.error("Error en actualizarEstadoCita:", error);
    throw error;
  }
}


// ahora queremos obtener las citas que tiene el peluqero en un dia exacto asi las puede mirar, añadimos los datos del 
// cliente que ha reseraad y el servicio que es para que el peluqero vea ya todo en las citas
export async function obtenerCitaPorFecha(fecha) {
try {
  const sql = `
      SELECT 
        c.id,
        c.fecha,
        c.hora_inicio,
        c.hora_fin,
        c.estado,
        u.nombre AS usuario_nombre,
        u.email AS usuario_email,
        s.nombre AS servicio_nombre,
        s.duracion_minutos,
        s.precio
      FROM citas c
      INNER JOIN usuarios u ON c.id_usuario = u.id
      INNER JOIN servicios s ON c.id_servicio = s.id
      WHERE c.fecha = ?
      ORDER BY c.hora_inicio ASC 
    `;

const [result]= await pool.query(sql,[fecha]);//[0-nombre,correo fecha ,duracion ,incio y fin , fecha][type:int ...]
return result; // me devolvera un aarray con todas las citas obtenidas
} catch (error) {
  console.error('error en obtener obtenercitaporfecha',error);
  throw error;
}
}