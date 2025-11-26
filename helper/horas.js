// back/helpers/horas.js

//Convierte una hora "HH:MM" o "HH:MM:SS" en minutos totales desde medianoche

export function horaAminutos(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}


//Comprueba si una cita está dentro del horario de apertura

export function estaDentroDelHorario(hora_inicio, hora_fin, apertura, cierre) {
  const inicioMin = horaAminutos(hora_inicio);
  const finMin = horaAminutos(hora_fin);
  const aperturaMin = horaAminutos(apertura);
  const cierreMin = horaAminutos(cierre);

  // Debe empezar después o igual que apertura
  if (inicioMin < aperturaMin) return false;

  // Debe terminar antes o igual que cierre
  if (finMin > cierreMin) return false;

  // Debe tener duración positiva
  if (finMin <= inicioMin) return false;

  return true;
}
