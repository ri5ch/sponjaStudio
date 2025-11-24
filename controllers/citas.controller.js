// backend/controllers/citas.controller.js

import { crearCita, listarCitas } from "../models/citas.model.js";

// listar citas
export async function citas(req, res) {
  try {
    const lista = await listarCitas();

    return res.status(200).json({
      ok: true,
      mensaje: 'citas obtenidas correctamente',
      citas: lista
    });

  } catch (error) {
    console.error('Error en citas controller:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al listar citas'
    });
  }
}

// crear cita nueva
export async function citaNueva(req, res) {
  try {
    // id_usuario lo sacamos del token 
    const id_usuario = req.usuario.id;

    //obtemos el json con los datos enviados por el cliente
    // llamamos a la funcion cfrear para que ahga la consul sql pasanodle el 
    // objeto js completo con los datos que contiene "nombre":"richard" y que obtendremos en el model 
    // haceindo desestruciring ya que al hacer {dentro de cada parametro}obtenemos directamte el valor
   
    const { id_servicio, fecha, hora_inicio, hora_fin } = req.body;

    // validación básica
    if (!id_servicio || !fecha || !hora_inicio || !hora_fin) {
      return res.status(400).json({
        ok: false,
        mensaje: 'id_servicio, fecha, hora_inicio y hora_fin son obligatorios'
      });
    }

    const nuevaId = await crearCita({
      id_usuario,
      id_servicio,
      fecha,
      hora_inicio,
      hora_fin
    });

    return res.status(201).json({
      ok: true,
      mensaje: 'cita creada correctamente',
      cita: {
        id: nuevaId,
        id_usuario,
        id_servicio,
        fecha,
        hora_inicio,
        hora_fin,
        estado: 'pendiente'
      }
    });

  } catch (error) {
    console.error('Error en citaNueva controller:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al crear cita'
    });
  }
}

