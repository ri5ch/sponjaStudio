// servicio.model.js
// importamos pool que nos dejara realizar varias peticiones sql 
import pool from "../config/db.js";

// creamos la funcion para realizar la peticion sql de crear un servicio
export async function crearServicio({ nombre, descripcion, duracion_minutos, precio }) {
  try {
    const sql = `
      INSERT INTO servicios (nombre, descripcion, duracion_minutos, precio, activo)
      VALUES (?, ?, ?, ?, 1)
    `; // guardamos la consulta sql en sql

    // ahora queremos realizar la consulta para ello utilizamos pool.query pero ademas de la peticion
    // debemos enviar los valores recibidos del cliente
    const [result] = await pool.query(sql, [nombre, descripcion, duracion_minutos, precio]);

    // result.insertId -> la bbdd devuelve el id del nuevo servicio
    return result.insertId;
  } catch (error) {
    console.error("Error en crearServicio:", error);
    throw error;
  }
}

// ahora vamos a crear la funcion que nos permite hacer una peticion sql y recibir todos los servicios
export async function recibirServicios() {
  try {
    const sql = 'SELECT * FROM servicios';
    // yo de aqui voy a recibir un array con los servicios y otro con types
    const [result] = await pool.query(sql);
    return result;
  } catch (error) {
    console.error("Error en recibirServicios:", error);
    throw error;
  }
}

export async function unServicio({ id }) {
  try {
    // vamos a realizar la consulta que nos permita recibir un solo servicio
    const sql = 'SELECT * FROM servicios WHERE id = ?';
    const [result] = await pool.query(sql, [id]);

    if (result.length === 0) return null; // si no hay servicio, devolvemos null
    return result[0]; // primer servicio encontrado (por id es único)
  } catch (error) {
    console.error("Error en unServicio:", error);
    throw error;
  }
}

// ahora vamos a eliminar un servicio;
export async function eliminarServicio({ id }) {
  try {
    const sql = 'DELETE FROM servicios WHERE id = ?';
    const [result] = await pool.query(sql, [id]);

    // devolvemos cuántas filas se han borrado
    return result.affectedRows;
  } catch (error) {
    console.error('error al eliminar el servicio', error);
    throw error;
  }
}

// ahora vamos a realizar una funcion que haga una consulta sql que actualice un servicio
export async function actualizarServicio({ id, nombre, descripcion, duracion_minutos, precio }) {
  try {
    const sql = `
      UPDATE servicios
      SET nombre = ?, descripcion = ?, duracion_minutos = ?, precio = ?
      WHERE id = ?
    `;
    const [result] = await pool.query(sql, [nombre, descripcion, duracion_minutos, precio, id]);

    // devolvemos cuántas filas se han actualizado
    return result.affectedRows;
  } catch (error) {
    console.error('error al actualizar el servicio en la bdd', error);
    throw error;
  }
}
