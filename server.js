// backend/server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection } from './config/db.js';
import usuariosRoutes from './routes/usuarios.routes.js';
import servicioRoutes from './routes/servicios.routes.js'
import baberiasRoutes from './routes/barberia.routes.js';
import citasRouter from './routes/citas.routes.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Servidor funcionando correctamente');
});

app.get('/test-db', async (req, res) => {
  try {
    const result = await testConnection();
    res.json({ success: true, dbResult: result });
    console.log(`conectado correctametne a la bdd`);
  } catch (error) {
    console.error('Error probando la conexión a la BD:', error);
    res.status(500).json({ success: false, error: 'Error de conexión a la BD' });
  }
});

app.use('/usuarios',usuariosRoutes);
app.use('/servicios',servicioRoutes);
app.use('/barberias',baberiasRoutes);
app.use('/citas',citasRouter);


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
