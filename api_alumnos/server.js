const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const cors = require("cors");

const app = express();
const PORT = 3000;

// CORS para Angular
app.use(cors({ origin: "http://localhost:4200" }));

// Middleware para leer JSON en requests
app.use(express.json());

// Cargar YAML de Swagger
const swaggerDocument = YAML.load("./api-alumnos.yaml");

// Swagger UI local
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Estructura en memoria (simula BD)
let alumnos = [
  { id: 1, nombre: "Kaltum Abdala", matricula: "202256742", correo: "kaltum@correo.com" },
  { id: 2, nombre: "Pablo Ibarra", matricula: "202241171", correo: "pablo@correo.com" },
];

// Auxiliar de validación
function validarAlumnoPayload(body) {
  const { nombre, matricula, correo } = body;

  if (!nombre || typeof nombre !== "string") {
    return "El campo 'nombre' es obligatorio y debe ser string.";
  }
  if (!matricula || typeof matricula !== "string") {
    return "El campo 'matricula' es obligatorio";
  }
  if (!correo || typeof correo !== "string") {
    return "El campo 'correo' es obligatorio y debe ser string.";
  }
  return null;
}

// ✅ NUEVO: obtener el menor ID disponible (reutiliza huecos)
function obtenerSiguienteIdDisponible(lista) {
  const usados = new Set(lista.map((a) => a.id));
  let id = 1;
  while (usados.has(id)) id++;
  return id;
}

// ==== RUTAS /alumnos (CRUD) ====

// GET: listar alumnos (ordenados por id ascendente)
app.get("/alumnos", (req, res) => {
  const ordenados = [...alumnos].sort((a, b) => a.id - b.id);
  return res.status(200).json(ordenados);
});

// GET: alumno por id
app.get("/alumnos/:id", (req, res) => {
  const id = Number(req.params.id);
  const alumno = alumnos.find((a) => a.id === id);

  if (!alumno) {
    return res.status(404).json({ mensaje: "Alumno no encontrado" });
  }
  return res.status(200).json(alumno);
});

// POST: crear alumno
app.post("/alumnos", (req, res) => {
  const error = validarAlumnoPayload(req.body);
  if (error) {
    return res.status(400).json({ mensaje: "Parámetros inválidos", detalle: error });
  }

  const { nombre, matricula, correo } = req.body;

  // ✅ en vez de nextId++, reutiliza el menor id libre
  const id = obtenerSiguienteIdDisponible(alumnos);
  const nuevo = { id, nombre, matricula, correo };

  alumnos.push(nuevo);
  return res.status(201).json(nuevo);
});

// PUT: actualizar alumno (reemplazo completo)
app.put("/alumnos/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = alumnos.findIndex((a) => a.id === id);

  if (idx === -1) {
    return res.status(404).json({ mensaje: "Alumno no encontrado" });
  }

  const error = validarAlumnoPayload(req.body);
  if (error) {
    return res.status(400).json({ mensaje: "Parámetros inválidos", detalle: error });
  }

  const { nombre, matricula, correo } = req.body;
  const actualizado = { id, nombre, matricula, correo };

  alumnos[idx] = actualizado;
  return res.status(200).json(actualizado);
});

// DELETE: eliminar alumno
app.delete("/alumnos/:id", (req, res) => {
  const id = Number(req.params.id);
  const idx = alumnos.findIndex((a) => a.id === id);

  if (idx === -1) {
    return res.status(404).json({ mensaje: "Alumno no encontrado" });
  }

  alumnos.splice(idx, 1);
  return res.status(204).send();
});

// Arranque del servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Swagger UI en http://localhost:${PORT}/docs`);
});