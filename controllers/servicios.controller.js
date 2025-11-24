// servicios.controller.js
import {
  actualizarServicio,
  crearServicio,
  eliminarServicio,
  recibirServicios,
  unServicio
} from "../models/servicios.model.js";

// esto va a ser la conexion entre sql y la ruta realizando peticiones http para llevarlas a cabo

// Crear servicio
export async function crear(req, res) {
  try {
    const { nombre, descripcion, duracion_minutos, precio } = req.body;

    // validación básica opcional
    if (!nombre || !duracion_minutos || !precio) {
      return res.status(400).json({
        ok: false,
        mensaje: 'nombre, duracion_minutos y precio son obligatorios'
      });
    }

    const nuevoId = await crearServicio({ nombre, descripcion, duracion_minutos, precio });

    return res.status(201).json({
      ok: true,
      mensaje: "servicio creado correctamente",
      servicio: {
        id: nuevoId,
        nombre,
        descripcion,
        duracion_minutos,
        precio,
        activo: 1
      }
    });
  } catch (error) {
    console.error('Error en crear servicio:', error);
    return res.status(500).json({
      ok: false,
      mensaje: "error al crear servicio"
    });
  }
}

// Listar servicios
export async function listarServicios(req, res) {
  try {
    const servicios = await recibirServicios();
    return res.status(200).json({
      ok: true,
      mensaje: 'se ha listado los servicios correctamente',
      servicios
    });
  } catch (error) {
    console.error('Error en listarServicios:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al listar servicios'
    });
  }
}

// Obtener un servicio
export async function obtenerServicio(req, res) {
  try {
    const { id } = req.params;
    const servicio = await unServicio({ id });

    if (!servicio) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Servicio no encontrado'
      });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'recurso obtenido correctamente',
      servicio
    });

  } catch (error) {
    console.error('Error en obtenerServicio:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'Error al obtener el servicio'
    });
  }
}

// Eliminar servicio
export async function eliminar(req, res) {
  try {
    const { id } = req.params;

    // comprobamos primero si existe
    const servicio = await unServicio({ id });
    if (!servicio) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Servicio no encontrado'
      });
    }

    const filas = await eliminarServicio({ id });

    if (filas === 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se pudo eliminar el servicio'
      });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'servicio eliminado correctamente'
    });
  } catch (error) {
    console.error('Error en eliminar servicio:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al intentar eliminar el servicio'
    });
  }
}

// Actualizar servicio
export async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const { nombre, descripcion, duracion_minutos, precio } = req.body;

    // comprobamos si existe el servicio
    const servicioActual = await unServicio({ id });
    if (!servicioActual) {
      return res.status(404).json({
        ok: false,
        mensaje: 'Servicio no encontrado'
      });
    }

    const filas = await actualizarServicio({
      id,
      nombre,
      descripcion,
      duracion_minutos,
      precio
    });

    if (filas === 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se pudo actualizar el servicio'
      });
    }

    // opcional: volver a leer el servicio actualizado
    const servicioActualizado = await unServicio({ id });

    return res.status(200).json({
      ok: true,
      mensaje: 'servicio actualizado correctamente',
      servicio: servicioActualizado
    });

  } catch (error) {
    console.error('Error en actualizar servicio:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al actualizar servicio'
    });
  }
}
