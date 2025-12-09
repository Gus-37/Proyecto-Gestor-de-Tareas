# Informe Final: Gestor de Tareas

## 1. Resumen Ejecutivo

**Task Manager** es una aplicación web full-stack desarrollada con **React**, **Express.js** y **MongoDB** que permite a los usuarios crear, editar, completar y eliminar tareas de forma intuitiva. El objetivo de esta práctica es demostrar el dominio en desarrollo full-stack, integración de APIs REST, manejo de estado en React, y operaciones CRUD contra una base de datos NoSQL. La aplicación proporciona una interfaz moderna y responsiva donde los usuarios pueden gestionar su lista de tareas en tiempo real, con validaciones, manejo de errores y una experiencia de usuario fluida.

---

## 2. Requisitos y Preparación del Entorno

### 2.1 Requisitos Previos

- **Node.js**: v18.0.0 o superior
- **npm**: v9.0.0 o superior
- **MongoDB**: Instancia local o cluster en MongoDB Atlas
- **VSCode**: Editor recomendado (o cualquier editor de texto)
- **Git**: Opcional, para control de versiones

### 2.2 Versión Recomendada de Node.js

```
Node.js: v18.19.0 o v20.x (LTS)
npm: v9.x o superior
```

Verificar versión instalada:
```bash
node --version
npm --version
```

### 2.3 Instrucciones de Instalación

#### Clonar o descargar el proyecto
```bash
cd task-manager
```

#### Instalar dependencias del Backend
```bash
cd backend
npm install
```

#### Instalar dependencias del Frontend
```bash
cd ../frontend
npm install
```

### 2.4 Variables de Entorno

#### Backend (.env)
Crear archivo `backend/.env`:
```
MONGO_URI=mongodb://localhost:27017/task-manager
PORT=4000
NODE_ENV=development
```

**Nota**: Si usas MongoDB Atlas:
```
MONGO_URI=mongodb+srv://usuario:contraseña@cluster.mongodb.net/task-manager
PORT=4000
NODE_ENV=development
```

#### Frontend (Vite - variables automáticas)
El frontend se conecta a `http://localhost:4000/api/tasks` por defecto (configurado en `frontend/src/services/api.js`).

---

## 3. Estructura del Proyecto

```
task-manager/
├── backend/
│   ├── index.js                 # Servidor Express y configuración
│   ├── package.json             # Dependencias y scripts
│   ├── .env                     # Variables de entorno
│   ├── models/
│   │   └── Task.js              # Esquema de MongoDB para tareas
│   └── routes/
│       └── tasks.js             # Rutas API REST
│
├── frontend/
│   ├── index.html               # HTML principal
│   ├── vite.config.js           # Configuración de Vite
│   ├── eslint.config.js         # Configuración de ESLint
│   ├── package.json             # Dependencias y scripts
│   ├── src/
│   │   ├── main.jsx             # Punto de entrada React
│   │   ├── App.jsx              # Componente raíz
│   │   ├── App.css              # Estilos globales
│   │   ├── index.css            # CSS base
│   │   ├── components/          # Componentes reutilizables
│   │   │   ├── Header.jsx       # Encabezado de la app
│   │   │   ├── TaskForm.jsx     # Formulario para crear tareas
│   │   │   ├── TaskList.jsx     # Lista de tareas
│   │   │   ├── TaskItem.jsx     # Item individual de tarea
│   │   │   ├── TaskDetails.jsx  # Detalles de tarea
│   │   │   ├── Loader.jsx       # Spinner de carga
│   │   │   └── ErrorBanner.jsx  # Mensaje de error
│   │   ├── pages/
│   │   │   ├── HomePage.jsx     # Página principal
│   │   │   └── DetailsPage.jsx  # Página de detalles
│   │   ├── hooks/
│   │   │   └── useTasks.js      # Custom hook para estado de tareas
│   │   └── services/
│   │       └── api.js           # Cliente HTTP centralizado
│   └── public/                  # Archivos estáticos
│
└── INFORME.md                   # Este documento
```

### Descripción de Componentes y Archivos

| Archivo/Carpeta | Responsabilidad |
|---|---|
| **backend/index.js** | Configura Express, middleware (CORS, JSON), conecta MongoDB y levanta servidor |
| **backend/models/Task.js** | Define esquema Mongoose: title, description, completed, createdAt |
| **backend/routes/tasks.js** | Implementa 5 endpoints REST para CRUD de tareas |
| **frontend/src/App.jsx** | Componente raíz que renderiza HomePage |
| **frontend/src/pages/HomePage.jsx** | Orquesta componentes: Form, List, Loader, ErrorBanner; usa useTasks hook |
| **frontend/src/hooks/useTasks.js** | Custom hook: gestiona estado global (tasks, loading, error); acciones (add, edit, remove, toggle) |
| **frontend/src/services/api.js** | Centraliza llamadas fetch: getTasks, createTask, updateTask, deleteTask |
| **frontend/src/components/TaskForm.jsx** | Formulario de entrada para crear nuevas tareas |
| **frontend/src/components/TaskList.jsx** | Renderiza lista de TaskItem; muestra mensaje si vacío |
| **frontend/src/components/TaskItem.jsx** | Renderiza tarea individual con botones: toggle, editar, eliminar |
| **frontend/src/components/Loader.jsx** | Indicador visual de carga |
| **frontend/src/components/ErrorBanner.jsx** | Muestra mensajes de error |

---

## 4. Explicación Detallada por Módulo/Componente

### 4.1 Backend

#### **backend/index.js**

**Propósito**: Servidor Express que actúa como punto de entrada de la API REST.

**Responsabilidades**:
- Cargar variables de entorno
- Configurar middleware (CORS, JSON)
- Conectar a MongoDB
- Registrar rutas
- Iniciar servidor en puerto definido

**Flujo**:
```
1. require("dotenv").config() → carga .env
2. express() → crea app
3. app.use(cors(), express.json()) → middleware
4. mongoose.connect() → conecta BD
5. app.listen(PORT) → inicia servidor
```

**Código**:
```javascript
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas
const taskRoutes = require("./routes/tasks");
app.use("/api/tasks", taskRoutes);

// Conexión a MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ Conectado a MongoDB");
    app.listen(PORT, () => 
      console.log(`🚀 Servidor en http://localhost:${PORT}`)
    );
  })
  .catch((err) => 
    console.error("❌ Error al conectar MongoDB:", err)
  );
```

---

#### **backend/models/Task.js**

**Propósito**: Define la estructura de datos (esquema) de una tarea en MongoDB.

**Campos**:
| Campo | Tipo | Requerido | Descripción |
|-------|------|-----------|-------------|
| title | String | Sí | Nombre o descripción de la tarea |
| description | String | No | Descripción detallada (opcional) |
| completed | Boolean | No | Estado de completitud (default: false) |
| createdAt | Date | No | Timestamp automático de creación |

**Código**:
```javascript
const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Task", TaskSchema);
```

---

#### **backend/routes/tasks.js**

**Propósito**: Implementa todos los endpoints REST para operaciones CRUD de tareas.

**Endpoints**:

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/tasks` | Obtener todas las tareas |
| POST | `/api/tasks` | Crear nueva tarea |
| GET | `/api/tasks/:id` | Obtener tarea por ID |
| PUT | `/api/tasks/:id` | Actualizar tarea |
| DELETE | `/api/tasks/:id` | Eliminar tarea |

**Ejemplos de Request/Response**:

##### GET /api/tasks
```bash
curl http://localhost:4000/api/tasks
```

**Response**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Hacer compras",
    "description": "Comprar leche y pan",
    "completed": false,
    "createdAt": "2025-12-08T10:30:00.000Z"
  }
]
```

##### POST /api/tasks
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Nueva tarea","description":"Detalles"}'
```

**Response** (201 Created):
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "title": "Nueva tarea",
  "description": "Detalles",
  "completed": false,
  "createdAt": "2025-12-08T11:00:00.000Z"
}
```

##### PUT /api/tasks/:id
```bash
curl -X PUT http://localhost:4000/api/tasks/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

**Response**:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Hacer compras",
  "description": "Comprar leche y pan",
  "completed": true,
  "createdAt": "2025-12-08T10:30:00.000Z"
}
```

##### DELETE /api/tasks/:id
```bash
curl -X DELETE http://localhost:4000/api/tasks/507f1f77bcf86cd799439011
```

**Response** (204 No Content) o confirmación.

**Códigos de Error**:
- `500`: Error interno del servidor (DB, validación)
- `404`: Tarea no encontrada
- `400`: Datos inválidos

---

### 4.2 Frontend

#### **frontend/src/services/api.js**

**Propósito**: Centralizar todas las llamadas HTTP a la API backend. Facilita mantenimiento y reutilización.

**Funciones Exportadas**:

```javascript
export async function getTasks()
export async function createTask(task)
export async function getTaskById(id)
export async function updateTask(id, updates)
export async function deleteTask(id)
```

**Ejemplo de Uso**:
```javascript
import { createTask, getTasks } from "../services/api";

// Obtener tareas
const tasks = await getTasks(); // GET /api/tasks

// Crear tarea
const newTask = await createTask({ 
  title: "Mi tarea", 
  completed: false 
}); // POST /api/tasks
```

---

#### **frontend/src/hooks/useTasks.js**

**Propósito**: Custom hook que centraliza toda la lógica de estado y llamadas a API relacionadas con tareas.

**Estado**:
```javascript
const [tasks, setTasks] = useState([])        // Lista de tareas
const [loading, setLoading] = useState(false) // Indicador de carga
const [error, setError] = useState(null)      // Mensaje de error
```

**Acciones**:

| Acción | Parámetros | Descripción |
|--------|-----------|-------------|
| `loadTasks()` | — | Obtiene todas las tareas y actualiza estado |
| `addTask(title)` | title (string) | Crea nueva tarea y la agrega a la lista |
| `editTask(id, title)` | id, title | Actualiza el título de una tarea |
| `removeTask(id)` | id | Elimina tarea por ID |
| `toggleComplete(id)` | id | Marca/desmarca tarea como completada |

**Flujo de Datos**:
```
loadTasks()
  → setLoading(true)
  → getTasks() [API call]
  → setTasks(data)
  → setLoading(false)

addTask(title)
  → createTask({ title, completed: false }) [API call]
  → setTasks([...prev, newTask])

toggleComplete(id)
  → updateTask(id, { completed: !prev.completed }) [API call]
  → setTasks(updated)
```

---

#### **frontend/src/pages/HomePage.jsx**

**Propósito**: Página principal que orquesta todos los componentes.

**Props/Datos que Recibe**:
- Hook `useTasks()` retorna: `{ tasks, loading, error, addTask, editTask, removeTask, toggleComplete }`

**Estructura**:
```jsx
<div className="container">
  <Header />
  {loading && <Loader />}
  {error && <ErrorBanner message={error} />}
  <TaskForm onSubmit={addTask} />
  <TaskList 
    tasks={tasks}
    editTask={editTask}
    removeTask={removeTask}
    toggleComplete={toggleComplete}
  />
</div>
```

---

#### **frontend/src/components/TaskForm.jsx**

**Propósito**: Formulario controlado para crear nuevas tareas.

**Props**:
- `onSubmit` (function): Callback ejecutado al enviar formulario

**Flujo**:
```
1. Estado local: title (string)
2. onChange → actualiza state
3. onSubmit → valida title no vacío
4. onSubmit(title) → llama prop callback
5. setTitle("") → limpia input
```

---

#### **frontend/src/components/TaskList.jsx**

**Propósito**: Renderiza la lista de tareas iterando sobre el array.

**Props**:
- `tasks` (array): Lista de objetos Task
- `editTask, removeTask, toggleComplete` (functions): Callbacks

**Lógica**:
```javascript
if (!tasks.length) return <p>No hay tareas aún</p>

return (
  <ul>
    {tasks.map(task => 
      <TaskItem key={task._id} task={task} {...callbacks} />
    )}
  </ul>
)
```

---

#### **frontend/src/components/TaskItem.jsx**

**Propósito**: Renderiza un item individual de tarea con controles.

**Props**:
- `task` (object): { _id, title, completed, ... }
- `editTask, removeTask, toggleComplete` (functions)

**Controles**:
- Click en título → `toggleComplete(task._id)`
- Botón "✏️ Editar" → abre prompt, llama `editTask(id, newTitle)`
- Botón "🗑️ Eliminar" → llama `removeTask(task._id)`

---

#### **frontend/src/components/ErrorBanner.jsx**

**Propósito**: Muestra mensaje de error.

**Props**:
- `message` (string): Texto del error

---

#### **frontend/src/components/Loader.jsx**

**Propósito**: Spinner/indicador visual de carga.

---

#### **frontend/src/App.jsx**

**Propósito**: Componente raíz que renderiza HomePage.

```jsx
import HomePage from "./pages/HomePage.jsx";

function App() {
  return <HomePage />;
}
```

---

## 5. Modelo de Estado y Diagramas

### 5.1 Estado Global (useTasks Hook)

```javascript
{
  tasks: [
    {
      _id: "...",
      title: "Tarea 1",
      completed: false,
      createdAt: "..."
    }
  ],
  loading: boolean,
  error: string | null
}
```

### 5.2 Acciones Principales

1. **FETCH_TASKS**: `loadTasks()` → obtiene todas las tareas
2. **ADD_TASK**: `addTask(title)` → crea y añade nueva tarea
3. **EDIT_TASK**: `editTask(id, title)` → actualiza título
4. **REMOVE_TASK**: `removeTask(id)` → elimina tarea
5. **TOGGLE_COMPLETE**: `toggleComplete(id)` → cambia estado completed

### 5.3 Diagrama de Estado (TaskList)

```
            ┌─────────────┐
            │   MOUNTING  │
            └──────┬──────┘
                   │ loadTasks()
                   ↓
            ┌─────────────────┐
            │    LOADING      │
            │ loading: true   │
            └──────┬──────────┘
                   │ (API response)
                   ↓
        ┌─────────────────────────┐
        │ SUCCESS / ERROR         │
        │ loading: false          │
        │ tasks: [...] / error: "" │
        └─────────────────────────┘
                   │
           ┌───────┴───────┐
           ↓               ↓
      ┌─────────┐     ┌──────────┐
      │ RENDER  │     │ SHOW ERR │
      │ TASKS   │     │ BANNER   │
      └─────────┘     └──────────┘
```

### 5.4 Transiciones

| De → A | Acción | Condición |
|--------|--------|-----------|
| IDLE → LOADING | `loadTasks()` | useEffect al montar |
| LOADING → SUCCEEDED | API response OK | tasks actualizado |
| LOADING → FAILED | API response error | error message asignado |
| SUCCEEDED → SUCCEEDED | `addTask()` | nueva tarea añadida a lista |
| SUCCEEDED → LOADING | `removeTask()` | tarea eliminada, se recarga |

---

## 6. Backend: API y Esquema de Datos

### 6.1 Esquema de la Colección Task

**Nombre Colección**: `tasks`

**Estructura**:
```javascript
{
  _id: ObjectId,                      // ID único generado por MongoDB
  title: String,                      // Requerido
  description: String,                // Opcional
  completed: Boolean,                 // Default: false
  createdAt: Date                     // Default: Date.now()
}
```

### 6.2 Endpoints API

#### 1. GET /api/tasks - Obtener todas las tareas

**Request**:
```bash
GET /api/tasks HTTP/1.1
Host: localhost:4000
```

**Response** (200 OK):
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Comprar leche",
    "description": "En el supermercado",
    "completed": false,
    "createdAt": "2025-12-08T08:00:00.000Z"
  },
  {
    "_id": "507f1f77bcf86cd799439012",
    "title": "Estudiar React",
    "completed": true,
    "createdAt": "2025-12-07T15:30:00.000Z"
  }
]
```

**Error** (500):
```json
{
  "error": "Error al obtener tareas"
}
```

---

#### 2. POST /api/tasks - Crear nueva tarea

**Request**:
```bash
POST /api/tasks HTTP/1.1
Host: localhost:4000
Content-Type: application/json

{
  "title": "Nueva tarea",
  "description": "Detalles opcionales",
  "completed": false
}
```

**Response** (201 Created):
```json
{
  "_id": "507f1f77bcf86cd799439013",
  "title": "Nueva tarea",
  "description": "Detalles opcionales",
  "completed": false,
  "createdAt": "2025-12-08T10:15:00.000Z"
}
```

**Error** (500):
```json
{
  "error": "Error al crear tarea"
}
```

---

#### 3. GET /api/tasks/:id - Obtener tarea por ID

**Request**:
```bash
GET /api/tasks/507f1f77bcf86cd799439011 HTTP/1.1
Host: localhost:4000
```

**Response** (200):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Comprar leche",
  "description": "En el supermercado",
  "completed": false,
  "createdAt": "2025-12-08T08:00:00.000Z"
}
```

---

#### 4. PUT /api/tasks/:id - Actualizar tarea

**Request**:
```bash
PUT /api/tasks/507f1f77bcf86cd799439011 HTTP/1.1
Host: localhost:4000
Content-Type: application/json

{
  "title": "Comprar leche y pan",
  "completed": true
}
```

**Response** (200):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Comprar leche y pan",
  "description": "En el supermercado",
  "completed": true,
  "createdAt": "2025-12-08T08:00:00.000Z"
}
```

---

#### 5. DELETE /api/tasks/:id - Eliminar tarea

**Request**:
```bash
DELETE /api/tasks/507f1f77bcf86cd799439011 HTTP/1.1
Host: localhost:4000
```

**Response** (204 No Content o 200):
```json
{}
```

---

### 6.3 Resumen de Códigos HTTP

| Código | Significado |
|--------|------------|
| 200 | OK - Operación exitosa |
| 201 | Created - Recurso creado |
| 204 | No Content - Eliminado correctamente |
| 400 | Bad Request - Datos inválidos |
| 404 | Not Found - Recurso no existe |
| 500 | Internal Server Error - Error en servidor/BD |

---

## 7. Pruebas Automatizadas

### 7.1 Tests Implementados

Actualmente el proyecto tiene configurados los siguientes archivos de test:

| Archivo | Descripción |
|---------|------------|
| `frontend/src/App.test.jsx` | Tests del componente App |
| `frontend/setupTest.js` | Configuración de Testing Library |

**Comando para ejecutar pruebas**:
```bash
cd frontend
npm test
```

### 7.2 Ejemplos de Tests a Implementar

#### Test 1: TaskForm renderiza correctamente

**Archivo**: `frontend/src/components/TaskForm.test.jsx`

```javascript
import { render, screen } from "@testing-library/react";
import TaskForm from "./TaskForm";

describe("TaskForm", () => {
  it("debe renderizar input y botón", () => {
    render(<TaskForm onSubmit={vi.fn()} />);
    expect(screen.getByPlaceholderText("Nueva tarea...")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Agregar/i })).toBeInTheDocument();
  });
});
```

#### Test 2: TaskList renderiza tareas

```javascript
import { render, screen } from "@testing-library/react";
import TaskList from "./TaskList";

it("debe renderizar lista de tareas", () => {
  const tasks = [
    { _id: "1", title: "Tarea 1", completed: false }
  ];
  render(<TaskList tasks={tasks} editTask={vi.fn()} removeTask={vi.fn()} toggleComplete={vi.fn()} />);
  expect(screen.getByText("Tarea 1")).toBeInTheDocument();
});
```

#### Test 3: useTasks carga tareas al montar

```javascript
import { renderHook, waitFor } from "@testing-library/react";
import { useTasks } from "./useTasks";
import * as api from "../services/api";

vi.mock("../services/api");

it("debe cargar tareas al montar", async () => {
  api.getTasks.mockResolvedValue([
    { _id: "1", title: "Test", completed: false }
  ]);
  
  const { result } = renderHook(() => useTasks());
  
  await waitFor(() => {
    expect(result.current.tasks).toHaveLength(1);
  });
});
```

#### Test 4: API getTasks retorna datos correctos

```javascript
import { getTasks } from "../services/api";

it("debe obtener todas las tareas de la API", async () => {
  const tasks = await getTasks();
  expect(Array.isArray(tasks)).toBe(true);
});
```

### 7.3 Estrategia de Mocking

Se utiliza **Vitest** como framework de testing (incluido en Vite) con:

- **Testing Library**: Para renderizar componentes React
- **vi.mock()**: Para mockear módulos (api.js)
- **MSW** (opcional): Para mockear llamadas HTTP

---

## 8. Instrucciones Paso a Paso para Ejecutar

### 8.1 Backend

**Paso 1**: Navegar a carpeta backend
```bash
cd backend
```

**Paso 2**: Instalar dependencias
```bash
npm install
```

**Paso 3**: Crear archivo `.env`
```env
MONGO_URI=mongodb://localhost:27017/task-manager
PORT=4000
NODE_ENV=development
```

**Paso 4**: Iniciar servidor
```bash
npm run dev
```

**Resultado Esperado**:
```
✅ Conectado a MongoDB
🚀 Servidor en http://localhost:4000
```

---

### 8.2 Frontend

**Paso 1**: En otra terminal, navegar a frontend
```bash
cd frontend
```

**Paso 2**: Instalar dependencias
```bash
npm install
```

**Paso 3**: Iniciar servidor de desarrollo
```bash
npm run dev
```

**Resultado Esperado**:
```
VITE v7.2.4  ready in 234 ms

➜  Local:   http://localhost:5173/
➜  press h to show help
```

**Paso 4**: Abrir en navegador
```
http://localhost:5173/
```

---

### 8.3 Ejemplos de Pruebas con curl

#### Obtener todas las tareas
```bash
curl http://localhost:4000/api/tasks
```

**Respuesta Esperada**:
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Mi primera tarea",
    "completed": false,
    "createdAt": "2025-12-08T10:00:00.000Z"
  }
]
```

---

#### Crear nueva tarea
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Aprender MongoDB","completed":false}'
```

**Respuesta Esperada**:
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "title": "Aprender MongoDB",
  "completed": false,
  "createdAt": "2025-12-08T11:00:00.000Z"
}
```

---

#### Actualizar tarea (marcar como completada)
```bash
curl -X PUT http://localhost:4000/api/tasks/507f1f77bcf86cd799439011 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

**Respuesta Esperada**:
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "title": "Mi primera tarea",
  "completed": true,
  "createdAt": "2025-12-08T10:00:00.000Z"
}
```

---

#### Eliminar tarea
```bash
curl -X DELETE http://localhost:4000/api/tasks/507f1f77bcf86cd799439011
```

**Respuesta Esperada**: `204 No Content`

---

## 9. Evidencias Obligatorias

*Nota: Adjuntar capturas de pantalla en el documento final*

### 9.1 Frontend - Lista de Tareas

**Descripción**: Captura mostrando la interfaz de usuario con lista de tareas cargadas.

**Debe incluir**:
- Encabezado ("Task Manager")
- Formulario de entrada para nueva tarea
- Lista con al menos 1-3 tareas
- Botones de acción (Editar, Eliminar)
- Tareas con estilos diferenciados (completadas vs pendientes)

---

### 9.2 Frontend - Creación de Tarea

**Descripción**: Captura del proceso de crear una nueva tarea.

**Debe incluir**:
1. Captura anterior al submit
2. Input con texto escrito
3. Captura después de hacer click en "Agregar"
4. Nueva tarea apareciendo en la lista

---

### 9.3 Backend - Conexión a MongoDB

**Descripción**: Captura del terminal mostrando servidor iniciado.

**Debe incluir**:
```
✅ Conectado a MongoDB
🚀 Servidor en http://localhost:4000
```

---

### 9.4 Pruebas Unitarias

**Descripción**: Captura de salida de `npm test` en frontend.

**Debe mostrar**:
```
✓ Pruebas pasadas
✗ Pruebas fallidas (si las hay)
PASS/FAIL summary
```

---

### 9.5 Peticiones curl/Postman

**Petición 1: GET /api/tasks**
```bash
curl http://localhost:4000/api/tasks
```

**Respuesta**:
```json
[...]
```

**Petición 2: POST /api/tasks**
```bash
curl -X POST http://localhost:4000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Nueva tarea"}'
```

**Respuesta**:
```json
{
  "_id": "...",
  "title": "Nueva tarea",
  ...
}
```

---

## 10. Análisis Crítico y Mejoras Propuestas

### 10.1 Problemas Encontrados

#### 1. **Falta de Validación en Backend**
- **Problema**: El backend no valida que `title` sea una cadena válida o que no esté vacía
- **Impacto**: Se pueden crear tareas con valores nulos o vacíos
- **Solución**: Usar librerías como `joi` o `express-validator`

#### 2. **No hay Autenticación**
- **Problema**: Cualquiera puede acceder y modificar todas las tareas
- **Impacto**: Riesgo de seguridad, sin privacidad
- **Solución**: Implementar JWT o sesiones con bcrypt

#### 3. **CORS abierto al mundo**
- **Problema**: `cors()` sin opciones permite cualquier origen
- **Impacto**: Exposición a ataques CSRF
- **Solución**: Configurar `cors({ origin: "http://localhost:5173" })`

#### 4. **Sin paginación en GET /tasks**
- **Problema**: Si hay miles de tareas, se cargan todas en memoria
- **Impacto**: Lentitud, mal rendimiento
- **Solución**: Implementar skip/limit o cursor pagination

#### 5. **Manejo de errores genérico**
- **Problema**: Todos los errores retornan 500 con mensaje genérico
- **Impacto**: Dificultad para debuguear
- **Solución**: Diferenciar errores (validación 400, no encontrado 404, etc.)

#### 6. **Sin tests automatizados**
- **Problema**: Cero cobertura de testing
- **Impacto**: Cambios pueden romper funcionalidad sin detectarlo
- **Solución**: Escribir tests con Jest/Vitest (mínimo 80% cobertura)

### 10.2 Mejoras Técnicas Propuestas

#### Mejora 1: Autenticación con JWT ⭐⭐⭐

**Prioridad**: ALTA

**Impacto**: 
- Separar datos por usuario
- Aumentar seguridad
- Agregar capa de privacidad

**Implementación**:
1. Agregar modelo User con email/password
2. Hash de contraseña con bcrypt
3. Generar JWT al login
4. Middleware para verificar token en rutas protegidas

**Beneficio**: Multi-usuario, seguridad garantizada.

---

#### Mejora 2: Validación de Datos ⭐⭐⭐

**Prioridad**: ALTA

**Impacto**:
- Evitar datos inválidos en BD
- Errores más informativos al cliente
- Reducir bugs

**Implementación**:
```javascript
const { body, validationResult } = require("express-validator");

router.post("/", 
  body("title").notEmpty().isString(),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    // continuar...
  }
);
```

**Beneficio**: Confiabilidad de datos.

---

#### Mejora 3: Paginación ⭐⭐

**Prioridad**: MEDIA

**Impacto**:
- Mejor rendimiento en listas grandes
- Menos transferencia de datos

**Implementación**:
```javascript
router.get("/?page=1&limit=10", async (req, res) => {
  const page = req.query.page || 1;
  const limit = req.query.limit || 10;
  const skip = (page - 1) * limit;
  
  const tasks = await Task.find().skip(skip).limit(limit);
  const total = await Task.countDocuments();
  
  res.json({ tasks, total, pages: Math.ceil(total / limit) });
});
```

**Beneficio**: Escalabilidad.

---

#### Mejora 4: Tests Automatizados ⭐⭐⭐

**Prioridad**: ALTA

**Impacto**:
- Confianza en cambios
- Detección temprana de bugs
- Documentación viva

**Herramientas**:
- Backend: Jest + supertest
- Frontend: Vitest + React Testing Library

**Beneficio**: Código confiable.

---

#### Mejora 5: Filtros Avanzados ⭐⭐

**Prioridad**: MEDIA

**Funcionalidades**:
- Filtrar por estado (completada/pendiente)
- Buscar por título
- Ordenar por fecha
- Etiquetas/categorías

**Ejemplo**:
```javascript
router.get("/?status=pending&sort=-createdAt", async (req, res) => {
  // implementación
});
```

---

### 10.3 Extensiones Funcionales

1. **Filtros por estado** → selector dropdown en UI
2. **Etiquetas/categorías** → agregar campo tags al modelo
3. **Prioridades** → field priority (low, medium, high)
4. **Drag & drop** → reordenar tareas (librería: react-beautiful-dnd)
5. **Fechas de vencimiento** → dueDate field
6. **Subtareas** → nested tasks
7. **Comentarios** → comments array en Task
8. **Compartir tareas** → shared with users array
9. **Notificaciones** → email/push cuando vence tarea
10. **Tema oscuro** → dark mode toggle

---

## 11. Conclusiones

**Task Manager** es una aplicación full-stack funcional que demuestra:

✅ **Frontend**: React con componentes reutilizables, hooks personalizados, manejo de estado y llamadas API.

✅ **Backend**: API REST con Express, MongoDB/Mongoose, rutas CRUD, middleware.

✅ **Integración**: Comunicación client-server sin problemas de CORS.

✅ **Flujo de datos**: Unidireccional, clara y mantenible.

**Próximos pasos prioritarios**:
1. Implementar autenticación (JWT)
2. Agregar validaciones robustas
3. Escribir tests automatizados
4. Configurar CI/CD

---

## 12. Anexos

### A. Variables de Entorno

**Backend (.env)**:
```
MONGO_URI=mongodb://localhost:27017/task-manager
PORT=4000
NODE_ENV=development
```

**Frontend (vite.config.js)**:
```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
```

### B. Scripts Disponibles

**Backend**:
```json
{
  "start": "node index.js",
  "dev": "nodemon index.js"
}
```

**Frontend**:
```json
{
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview"
}
```

### C. Dependencias Principales

**Backend**:
- express: ^5.2.1
- mongoose: ^9.0.0
- cors: ^2.8.5
- dotenv: ^17.2.3

**Frontend**:
- react: ^19.2.0
- react-dom: ^19.2.0
- react-router-dom: ^7.10.0
- vite: ^7.2.4

---

**Autor**: Estudiante  
**Fecha**: Diciembre 8, 2025  
**Versión**: 1.0

