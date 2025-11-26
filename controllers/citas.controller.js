// backend/controllers/citas.controller.js

import { actualizarEstadoCita, crearCita, existeCitaEnRango, listarCitas, obtenerCitaPorFecha, obtenerCitaPorId, obtenerCitasDeUsuario } from "../models/citas.model.js";
import { obtenerHorarioBarberia } from "../models/barberia.model.js";
import { estaDentroDelHorario } from "../helper/horas.js";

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
        //3- por ultimo comprobamos que el horario coincida con la fecha que solciita el cliente
    const horario = await obtenerHorarioBarberia();

    const apertura = horario.horario_apertura; // ejemplo: "09:30:00"
    const cierre   = horario.horario_cierre;   // ejemplo: "20:30:00"

    // Quitamos segundos para que concuerden con hora_inicio/hora_fin
    const aperturaSimple = apertura.substring(0, 5); // 09:30
    const cierreSimple   = cierre.substring(0, 5);   // 20:30

    const dentro = estaDentroDelHorario(
      hora_inicio,
      hora_fin,
      aperturaSimple,
      cierreSimple
    );

    if (!dentro) {
      return res.status(400).json({
        ok: false,
        mensaje:
          `Horario inválido. La barbería abre a ${aperturaSimple} y cierra a ${cierreSimple}.`
      });
    }

  // 2 -Llamamos al model para ver si ya existe cita solapada
    const haySolape = await existeCitaEnRango({
      fecha,
      hora_inicio,
      hora_fin
    });

    // Si hay solapamiento => NO dejamos crear cita
    if (haySolape) {
      return res.status(400).json({
        ok: false,
        mensaje: "Ya existe una cita en ese horario. Elige otra hora."
      });
    }

    // si no hay solape CREAMOS la cita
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

// lista de las citas de un usuario
export async function listarCitasUsuaurio(req,res) {
  // obtenems primero el id del usuario que quiere ver sus citas ,es decir el 
  // que haya incinado sesion y esto lo recuperamos gracias al middleware que tine un payload donde guardmaos los datos en req
 try {
  const id_usuario=req.usuario.id;
  // llamamos a la funcion para que realice la consulta sql
  const citas= await obtenerCitasDeUsuario(id_usuario);
  return res.status(200).json({ok:true , mensaje:'citas obtenidas correctamente',citas});
 } catch (error) {
  return res.status(500).json({ok:false,mensaje:'error al obtener las citas del usuario',error});
 } 

}

/**
 * cancelarCitaUser
 * PATCH /citas/:id/cancelar
 * - Solo el dueño de la cita puede cancelarla
 * - Cambia estado a "cancelada_por_usuario"
 */
export async function cancelarCitaUser(req, res) {
  try {
    // id del usuario logueado (viene del token, gracias a comprobarAuth)
    const id_usuario = req.usuario.id;

    // id de la cita, desde la URL
    const { id } = req.params;

    // Buscamos la cita
    const cita = await obtenerCitaPorId(id);

    // Si no existe → 404
    if (!cita) {
      return res.status(404).json({
        ok: false,
        mensaje: "No existe una cita con ese id"
      });
    }

    // Si la cita no pertenece al usuario logueado → 403
    if (cita.id_usuario !== id_usuario) {
      return res.status(403).json({
        ok: false,
        mensaje: "No puedes cancelar una cita que no es tuya"
      });
    }

    // Si ya está cancelada → 400
    if (
      cita.estado === "cancelada_por_usuario" ||
      cita.estado === "cancelada_por_barberia"
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Esta cita ya está cancelada"
      });
    }

    // Actualizamos estado a cancelada_por_usuario
    const filas = await actualizarEstadoCita(id, "cancelada_por_usuario");

    if (filas === 0) {
      // No se actualizó nada, algo raro ha pasado
      return res.status(400).json({
        ok: false,
        mensaje: "No se pudo cancelar la cita"
      });
    }

    // Todo OK
    return res.status(200).json({
      ok: true,
      mensaje: "Cita cancelada correctamente por el usuario"
    });

  } catch (error) {
    console.error("Error en cancelarCitaUser:", error);
    return res.status(500).json({
      ok: false,
      mensaje: "Error interno al cancelar la cita"
    });
  }
}

/**
 * cancelarCitaAdmin
 * PATCH /citas/:id/cancelar-admin
 * - Solo admin (esAdmin en la ruta)
 * - Puede cancelar cualquier cita
 * - Cambia estado a "cancelada_por_barberia"
 */
export async function cancelarCitaAdmin(req, res) {
  try {
    const { id } = req.params;

    // Buscamos la cita
    const cita = await obtenerCitaPorId(id);

    if (!cita) {
      return res.status(404).json({
        ok: false,
        mensaje: "No existe una cita con ese id"
      });
    }

    // Si ya está cancelada por quien sea → 400
    if (
      cita.estado === "cancelada_por_usuario" ||
      cita.estado === "cancelada_por_barberia"
    ) {
      return res.status(400).json({
        ok: false,
        mensaje: "Esta cita ya está cancelada"
      });
    }

    // Actualizamos estado a cancelada_por_barberia
    const filas = await actualizarEstadoCita(id, "cancelada_por_barberia");

    if (filas === 0) {
      return res.status(400).json({
        ok: false,
        mensaje: "No se pudo cancelar la cita"
      });
    }

    return res.status(200).json({
      ok: true,
      mensaje: "Cita cancelada correctamente por la barbería"
    });

  } catch (error) {
    console.error("Error en cancelarCitaAdmin:", error);
    return res.status(500).json({
      ok: false,
      mensaje: "Error interno al cancelar la cita (admin)"
    });
  }
}

export async function citasPorFecha(req,res) {
  try {
    // obtenemos la fecha concreta enviada por el admin en la url
    const {fecha}=req.params;
    // hacemos un pequeño condicional por si no recibimos ninguna fecha
    if (!fecha) {
        return res.status(400).json({
        ok: false,
        mensaje: 'La fecha es obligatoria en la URL (formato YYYY-MM-DD)'
      });
    }
    // le pasamos esta fecha a ala fncion que reliaz la consulta sql
    const citas=await obtenerCitaPorFecha(fecha);
    
    // si ha encontrado las citas de ese dia le enviamos un ok al servidor y los datos de las citas
     return res.status(200).json({
      ok: true,
      mensaje:
        citas.length === 0
          ? 'No hay citas para este día'
          : 'Citas obtenidas correctamente',
      fecha,
      total: citas.length,
      citas
    });
  } catch (error) {
   return  res.status(500).json({ok:false,mensaje:'error al obtener citas hoy ',error});
  }
}