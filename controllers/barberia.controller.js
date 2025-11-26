// back/controllers/barberia.controller.js
import {
  actualizarBarberia,
  listarBarberias,
  traerBarberia
} from "../models/barberia.model.js";

export async function listar(req, res) {
  try {
    const barberias = await listarBarberias();
    return res.status(200).json({
      ok: true,
      mensaje: 'lista de barberias recibida con exito',
      barberias
    });
  } catch (error) {
    console.error('Error en listar:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al listar las barberias'
    });
  }
}

export async function unaBarberia(req, res) {
  try {
    const { id } = req.params;
    const barberia = await traerBarberia({ id });

    if (!barberia) {
      return res.status(404).json({
        ok: false,
        mensaje: 'No se ha encontrado ninguna barberia con este id'
      });
    }

    return res.status(200).json({
      ok: true,
      mensaje: 'barberia obtenida correctamente',
      barberia
    });
  } catch (error) {
    console.error('Error en unaBarberia:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al obtener una barberia'
    });
  }
}

// actualizar barberia
export async function actualizarB(req, res) {
  try {
    const { id } = req.params;

    // buscamos si existe esa barbería
    const barberiaActual = await traerBarberia({ id });
    if (!barberiaActual) {
      return res.status(404).json({
        ok: false,
        mensaje: 'No se ha encontrado ninguna barberia con este id'
      });
    }

    // recibimos los campos que el cliente quiere actualizar
    const {
      nombre,
      descripcion,
      direccion,
      telefono,
      email,
      imagen_principal,
      horario_apertura,
      horario_cierre,
      dias_abiertos
    } = req.body;

    // montamos los datos actualizados usando lo nuevo si viene, o lo viejo si no
    const datosActualizados = {
      id,
      nombre: nombre ?? barberiaActual.nombre,
      descripcion: descripcion ?? barberiaActual.descripcion,
      direccion: direccion ?? barberiaActual.direccion,
      telefono: telefono ?? barberiaActual.telefono,
      email: email ?? barberiaActual.email,
      imagen_principal: imagen_principal ?? barberiaActual.imagen_principal,
      horario_apertura: horario_apertura ?? barberiaActual.horario_apertura,
      horario_cierre: horario_cierre ?? barberiaActual.horario_cierre,
      dias_abiertos: dias_abiertos ?? barberiaActual.dias_abiertos
    };

    const filas = await actualizarBarberia(datosActualizados);

    if (filas === 0) {
      return res.status(400).json({
        ok: false,
        mensaje: 'No se pudo actualizar la barberia'
      });
    }

    // volvemos a leer para devolver la barbería actualizada
    const barberiaActualizada = await traerBarberia({ id });

    return res.status(200).json({
      ok: true,
      mensaje: 'barberia actualizada correctamente',
      barberia: barberiaActualizada
    });
  } catch (error) {
    console.error('Error en actualizarBarberiaController:', error);
    return res.status(500).json({
      ok: false,
      mensaje: 'error al intentar actualizar la barberia'
    });
  }
}

