const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Estado compartido
let estado = {
  distancia: null,
  comando: 'detener',        // solo usado si modoAutomatico = false
  modoAutomatico: false
};

// ─── 1. Arduino envía lectura del sensor ───────────────
app.post('/sensor', (req, res) => {
  const { distancia } = req.body;
  if (distancia === undefined || isNaN(distancia)) {
    return res.status(400).json({ error: 'Distancia inválida' });
  }
  estado.distancia = parseFloat(distancia);
  res.json({ ok: true });
});

// ─── 2. Arduino pide el comando actual ─────────────────
app.get('/comando', (req, res) => {
  res.json({
    comando: estado.comando,
    modoAutomatico: estado.modoAutomatico
  });
});

// ─── 3. Web envía comando manual ───────────────────────
app.post('/motor', (req, res) => {
  const { comando } = req.body;
  if (!['izquierda', 'derecha', 'detener'].includes(comando)) {
    return res.status(400).json({ error: 'Comando inválido' });
  }
  if (estado.modoAutomatico) {
    return res.status(403).json({ error: 'Modo automático activo' });
  }
  estado.comando = comando;
  res.json({ ok: true });
});

// ─── 4. Web activa/desactiva modo automático ──────────
app.post('/modo-auto', (req, res) => {
  const { activo } = req.body;
  if (typeof activo !== 'boolean') {
    return res.status(400).json({ error: 'activo debe ser true/false' });
  }
  estado.modoAutomatico = activo;
  // Al activar modo automático, ignoramos el comando manual
  if (activo) {
    estado.comando = 'detener'; // opcional: reset
  }
  res.json({ ok: true });
});

// ─── 5. Web obtiene estado completo ────────────────────
app.get('/estado', (req, res) => {
  res.json(estado);
});

app.listen(PORT, () => {
  console.log(`🚀 API corriendo en puerto ${PORT}`);
});