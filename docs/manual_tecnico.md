# MANUAL TÉCNICO
## Sistema: Contemos Juntos
### Versión 1.0 - Mayo 2026

---

## ÍNDICE

1. [Introducción Técnica](#1-introducción-técnica)
2. [Arquitectura del Sistema](#2-arquitectura-del-sistema)
3. [Tecnologías Utilizadas](#3-tecnologías-utilizadas)
4. [Estructura del Código](#4-estructura-del-código)
5. [Configuración del Entorno](#5-configuración-del-entorno)
6. [Ejecución del Proyecto](#6-ejecución-del-proyecto)
7. [Protocolo de Seguridad](#7-protocolo-de-seguridad)
8. [Escala y Buenas Prácticas](#8-escala-y-buenas-prácticas)
9. [Mantenimiento y Actualizaciones](#9-mantenimiento-y-actualizaciones)
10. [Anexos](#10-anexos)

---

## 1. INTRODUCCIÓN TÉCNICA

**Contemos Juntos** es una aplicación web **full‑stack** diseñada para la gestión de ayudas humanitarias. La arquitectura separa **frontend** y **backend**, permitiendo una escalabilidad independiente y facilitando el mantenimiento.

- **Identificador del Sistema:** `contemos_juntos_v1.0`
- **Propósito:** Proveer una solución centralizada que garantice trazabilidad, auditabilidad y seguridad en la distribución de recursos a familias vulnerables.

---

## 2. ARQUITECTURA DEL SISTEMA

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │◄──►│   Backend API   │◄──►│   Base de Datos │
│   (React SPA)  │    │   (Node.js)    │    │   (MySQL)      │
│   Vite         │    │   Express      │    │                │
└─────────────────┘    └─────────────────┘    └─────────────────┘
        │                       │                       │
        │ HTTP/REST             │ HTTPS/SSL             │
        │                       │                       │
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Render        │    │   Aiven (opt.)  │    │   AWS/GCP       │
│   (Hosting)     │    │   (Producción) │    │   Infraestructura│
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

**Flujo de datos:**
1. El usuario interactúa con la SPA (React + Vite).
2. La SPA consume la API REST del backend (`/api/*`).
3. El backend valida el JWT, ejecuta la lógica de negocio y persiste datos en MySQL.
4. PDFs se generan en el backend con **PDFKit** y se devuelven como streams.
5. En producción, Render sirve el backend y actúa como CDN para los recursos estáticos del frontend.

---

## 3. TECNOLOGÍAS UTILIZADAS

| Capa | Tecnologías | Versiones | Comentario |
|------|-------------|-----------|------------|
| **Backend** | Node.js | v18+ | Runtime JavaScript de alto rendimiento |
| | Express.js | v5.2.1 | Framework web ligero y flexible |
| | MySQL | v5.7+ | Base de datos relacional (driver `mysql2/promise`) |
| | JWT | N/A | Autenticación basada en tokens (8 h expiración) |
| | bcrypt | v6.0.0 | Hash de contraseñas con salt rounds = 12 |
| | Helmet | N/A | Cabeceras de seguridad HTTP |
| | CORS | N/A | Restricción de origen |
| | Rate‑limit | N/A | Limita intentos de login (10/15 min) |
| | PDFKit | v0.17.2 | Generación de PDF en el servidor |
| | dotenv | v17.3.1 | Carga de variables de entorno |
| **Frontend** | React | v19.2.0 | Librería UI declarativa |
| | React‑Router‑DOM | v7.13.1 | Enrutamiento cliente |
| | Vite | v7.3.1 | Build y dev server ultra‑rápido |
| | Axios | v1.13.6 | Cliente HTTP con interceptores de token |
| | react‑hot‑toast | v2.6.0 | Notificaciones UI |
| | Lucide‑React | v0.577.0 | Iconos SVG modernos |
| | jsPDF + jsPDF‑autotable | v4.2.1 + v5.0.7 | Generación de PDFs en cliente (opcional) |
| **Infraestructura** | Render | N/A | Hosting con keep‑alive cada 12 min |
| | Aiven | N/A | Servicio MySQL gestionado (producción) |
| | Git | N/A | Control de versiones del proyecto |

---

## 4. ESTRUCTURA DEL CÓDIGO

```
contemos juntos/
├── backend/
│   ├── config/
│   │   └── db.js               # Conexión MySQL con pool y SSL opcional
│   ├── controllers/            # Lógica de negocio (CRUD)
│   │   ├── authController.js   # Login, generación de JWT, refresh
│   │   ├── familiasController.js
│   │   ├── personasController.js
│   │   ├── censosController.js
│   │   ├── inventarioController.js
│   │   ├── entregasController.js
│   │   └── reportesController.js
│   ├── routes/                 # Definición de endpoints REST
│   │   ├── authRoutes.js
│   │   ├── familiasRoutes.js
│   │   ├── personasRoutes.js
│   │   ├── censosRoutes.js
│   │   ├── inventarioRoutes.js
│   │   ├── entregasRoutes.js
│   │   └── reportesRoutes.js
│   ├── middlewares/
│   │   └── authMiddleware.js   # Verifica JWT y roles (RBAC)
│   ├── services/
│   │   └── pdfService.js       # Generación de comprobantes PDF mediante PDFKit
│   ├── scripts/                # Herramientas de administración y migración
│   │   ├── check-database.js
│   │   ├── hash_passwords.js   # Migración a bcrypt
│   │   ├── seed_db.js          # Datos de prueba para desarrollo
│   │   └── migrate_to_aiven.js # Migración a MySQL en Aiven
│   ├── server.js               # Entry point del backend (Express)
│   ├── package.json
│   └── .env.example            # Plantilla de variables de entorno
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx            # Enrutamiento principal (React Router)
│   │   ├── main.jsx           # Punto de entrada (ReactDOM.createRoot)
│   │   ├── components/
│   │   │   ├── ErrorBoundary.jsx   # Manejo global de errores UI
│   │   │   └── Layout/
│   │   │       ├── DashboardLayout.jsx # Wrapper con Header + Sidebar
│   │   │       ├── Header.jsx    # Barra superior con menú y logout
│   │   │       └── Sidebar.jsx   # Navegación lateral basada en roles
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Estado global de autenticación y token JWT
│   │   ├── pages/
│   │   │   ├── Landing.jsx      # Página pública de bienvenida
│   │   │   ├── Login.jsx        # Formulario de autenticación
│   │   │   ├── NotFound.jsx     # Error 404 personalizado
│   │   │   ├── Dashboard/
│   │   │   │   └── Home.jsx      # Vista principal segmentada por rol
│   │   │   ├── Familias/
│   │   │   │   └── Familias.jsx # CRUD de familias
│   │   │   ├── Personas/
│   │   │   │   └── Personas.jsx # CRUD de personas
│   │   │   ├── Inventario/
│   │   │   │   └── Inventario.jsx # Gestión de stock y lotes
│   │   │   ├── Censos/
│   │   │   │   └── Censos.jsx    # Registro de censos sociales
│   │   │   ├── Entregas/
│   │   │   │   └── Entregas.jsx  # Registro y validación de entregas
│   │   │   └── Reportes/
│   │   │       └── Reportes.jsx  # Generación de reportes PDF/Excel
│   │   ├── services/
│   │   │   └── api.js           # Cliente Axios con interceptor de JWT
│   │   └── styles/             # CSS modular (importado en componentes)
│   ├── public/                 # Assets estáticos: logo, favicon, etc.
│   ├── dist/                   # Build de producción (generado por Vite)
│   ├── index.html              # Plantilla HTML principal
│   ├── vite.config.js          # Configuración de Vite (alias, plugins)
│   ├── package.json
│   └── .env.example            # Variables de entorno del cliente (API base URL)
│
├── docs/
│   └── testing/                # Guías de pruebas automatizadas (E2E, unitarias)
│
├── .gitignore
├── README.md
├── SETUP.md                     # Guía paso‑a‑paso para desarrollo y producción
├── CHANGELOG.md                 # Historial de versiones y cambios
├── package.json                 # Scripts root (build, start, lint)
├── render.yaml                  # Configuración de despliegue en Render
├── build.sh                     # Script de construcción para CI/CD
└── .venv/                       # Entorno virtual Python (para tests E2E con pytest)
```

---

## 5. CONFIGURACIÓN DEL ENTORNO

### 5.1. Requisitos Previos
- **Node.js** ≥ v18
- **npm** ≥ v9 (incluido con Node.js)
- **MySQL** ≥ 5.7 (compatible con MariaDB 10+)
- **Git** (para control de versiones)
- **Python 3.8+** (solo si ejecutas pruebas E2E con pytest)

### 5.2. Variables de Entorno
> **Importante:** Copie los archivos `.env.example` a `.env` y ajuste los valores antes de iniciar la aplicación.

#### Backend (`backend/.env`)
```dotenv
# Puerto HTTP del servidor Express
PORT=5000

# Configuración de la base de datos MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=tu_contraseña
DB_NAME=contemos_juntos

# Clave secreta para firmar los JWT (debe ser larga y aleatoria)
JWT_SECRET=una_clave_secreta_muy_larga_y_segura

# URL pública del servicio cuando se ejecuta en Render (keep‑alive)
# Opcional – solo necesario en producción
RENDER_EXTERNAL_URL=https://tu-aplicacion.render.com
```

#### Frontend (`frontend/.env`)
```dotenv
# URL base del API del backend (sin /api al final)
VITE_API_BASE_URL=http://localhost:5000/api

# Título de la aplicación (solo UI)
VITE_APP_NAME=Contemos Juntos
VITE_APP_TITLE=Contemos Juntos – Sistema de Ayudas Humanitarias
```

### 5.3. Instalación de Dependencias
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

## 6. EJECUCIÓN DEL PROYECTO

### 6.1. Entorno de Desarrollo (Local)
Abra dos terminales (una para el backend, otra para el frontend).

**Terminal 1 – Backend**
```bash
cd backend
npm start   # o: node server.js
# El servidor escucha en http://localhost:5000
```

**Terminal 2 – Frontend**
```bash
cd frontend
npm run dev   # Vite dev server con hot‑module replacement
# La SPA se abre en http://localhost:5173
```

> ✅ El frontend está configurado para proxyar `/api/*` al backend en `localhost:5000` durante desarrollo.

### 6.2. Build y Despliegue en Producción (Render)
1. **Compilación**
```bash
# Desde la raíz del proyecto
npm run build   # Compila frontend y prepara backend
```
   - El build genera `frontend/dist/` y copia los archivos estáticos al backend para servirlos.
2. **Ejecución**
```bash
npm start   # Inicia el servidor Express que también sirve los assets estáticos
```
3. **Render Configuration**
   - Archivo `render.yaml` define el servicio web, comando `npm start`, y la rama de despliegue.
   - Si la variable `RENDER_EXTERNAL_URL` está presente, el backend ejecutará un **keep‑alive** cada 12 min para evitar el *cold‑start* en el plan gratuito.

### 6.3. Scripts Disponibles (Root `package.json`)
| Script | Descripción |
|--------|-------------|
| `npm run build` | Compila el frontend (Vite) y prepara el backend para producción |
| `npm start` | Inicia el backend (Express) que sirve el frontend estático |
| `npm run lint` | Ejecuta ESLint en todo el código del proyecto |
| `npm run test` | Ejecuta pruebas unitarias (si están configuradas) |
| `npm run e2e` | Ejecuta pruebas end‑to‑end con pytest + Selenium (requiere Python) |

---

## 7. PROTOCOLO DE SEGURIDAD

### 7.1. Autenticación y Autorización
- **JWT** (JSON Web Token) es generado al iniciar sesión y tiene una expiración de **8 horas**.
- El token se envia en el encabezado `Authorization: Bearer <token>` en cada request del cliente.
- **Middleware `authMiddleware.js`** verifica:
  - Valididad del token (firma y expiración)
  - Rol del usuario (RBAC) – `admin`, `operador`, `donante`, `auditor`

### 7.2. Protección de Credenciales
- Contraseñas almacenadas con **bcrypt** (salt rounds = 12). 
- Nunca se almacena la contraseña en texto plano.
- El script `hash_passwords.js` permite migrar contraseñas previas a bcrypt.

### 7.3. Seguridad en HTTP
- **Helmet**: Cabeceras `Content‑Security‑Policy`, `X‑Frame‑Options`, `X‑Content‑Type‑Options`, etc.
- **CORS**: Solo dominios permitidos (desarrollo: `http://localhost:5173`; producción: dominio de Render).
- **Rate Limiting**: 10 intentos de login por 15 min, 300 peticiones a la API por 15 min.

### 7.4. Validación y Sanitización de Entradas
- **express‑validator** se utiliza en todos los endpoints para garantizar:
  - Tipos de datos correctos
  - Longitud mínima/máxima
  - Formato de email, número de documento, etc.
- Sanitización contra **SQL Injection** mediante consultas parametrizadas (`?` placeholders).

### 7.5. Transacciones Críticas
- Operaciones que modifican varias tablas (e.g., entrega + actualización de inventario) se ejecutan dentro de **transacciones MySQL**.
- Si ocurre algún error, se hace `ROLLBACK` automáticamente.

### 7.6. Manejo de Errores
- Respuestas con códigos HTTP adecuados (`400`, `401`, `403`, `404`, `500`).
- Mensajes de error genéricos para no exponer información sensible.
- Logs estructurados en JSON (nivel `error`, `warn`, `info`).

---

## 8. ESCALA Y BUENAS PRÁCTICAS

### 8.1. Keep‑Alive en Render
```javascript
// server.js (añadir al final del archivo)
if (process.env.RENDER_EXTERNAL_URL) {
  setInterval(() => {
    fetch(process.env.RENDER_EXTERNAL_URL)
      .catch(() => console.warn('[keep‑alive] request failed'));
  }, 12 * 60 * 1000); // cada 12 minutos
}
```
Esto evita que el contenedor entre en estado *idle* y reduzca la latencia de primer request.

### 8.2. Optimización de PDFs
- **PDFKit** genera PDFs en streaming, evitando cargar todo el documento en memoria.
- Compresión de imágenes incorporadas (`jpeg` con calidad 0.75).
- Cache opcional de plantillas frecuentes (p.ej., comprobante de entrega estándar).

### 8.3. Monitoreo y Logging
- **Health‑check endpoint**: `GET /health` retorna `{status: 'ok'}`
- Integre con herramientas externas (Datadog, New Relic) usando el logger JSON.
- Rotación de logs con `logrotate` o solución basada en CloudWatch.

### 8.4. Backup y Recuperación de Base de Datos
1. **Dump diario** de MySQL:
   ```bash
   mysqldump -u root -p $DB_NAME > backup_$(date +%F).sql
   ```
2. **Almacén seguro**: Copiar el dump a S3 o a un bucket de Google Cloud Storage.
3. **Procedimiento de restauración** documentado en `docs/backup_restore.md`.

---

## 9. MANTENIMIENTO Y ACTUALIZACIONES

### 9.1. Actualizar Dependencias
```bash
# Backend
cd backend
npm outdated   # lista paquetes desactualizados
npm update     # actualiza a la última versión compatible

# Frontend
cd ../frontend
npm outdated
npm update
```
- Revise `CHANGELOG` de cada paquete crítico (e.g., `express`, `jwt`) antes de actualizar.

### 9.2. Migraciones de Base de Datos
1. Añada los cambios de tabla a `scripts/schema_output.txt`.
2. Cree una migración usando el script `migrate_to_aiven.js` (para entornos de producción).
3. Ejecute en staging antes de aplicar en producción.

### 9.3. Rotación de la Clave JWT
- Cada 6 meses regenere `JWT_SECRET` y despliegue una actualización de entorno.
- Mantenga la versión anterior por al menos una hora para permitir expiración de tokens activos.

### 9.4. Refactorizaciones Recomendadas
- **Modularizar Servicios**: Extraer lógica de negocio a capa de *services* (actualmente mezclada en `controllers`).
- **Tests Unitarios**: Añadir cobertura con Jest (backend) y Vitest (frontend).
- **CI/CD**: Configurar GitHub Actions que ejecuten lint, tests y despliegue automático a Render.

---

## 10. ANEXOS

### A. Diagrama de Arquitectura (texto)
```
[Cliente Browser]
   │  HTTP (HTTPS)  
   ▼                
[Frontend – React (Vite)]
   │  REST API (JSON)
   ▼                
[Backend – Express (Node.js)]
   │  MySQL driver (mysql2)
   ▼                
[Base de Datos – MySQL]
```

### B. Endpoints Principales (REST)
| Método | Ruta | Descripción | Protección |
|--------|------|-------------|------------|
| `POST` | `/api/auth/login` | Genera JWT | Público |
| `GET` | `/api/familias` | Lista familias | JWT + rol `admin`/`operador` |
| `POST`| `/api/familias` | Crear familia | JWT + rol `admin`/`operador` |
| `GET` | `/api/inventario` | Ver stock | JWT + rol `admin`/`operador` |
| `POST`| `/api/entregas` | Registrar entrega (valida duplicidad) | JWT + rol `admin`/`operador` |
| `GET` | `/api/reportes/entregas?from=...&to=...` | Reporte PDF de entregas | JWT + rol `admin`/`auditor` |
| `GET` | `/health` | Health‑check | Público |

### C. Comandos Útiles
| Acción | Comando |
|--------|---------|
| Iniciar backend (dev) | `npm start` (en `backend/`) |
| Iniciar frontend (dev) | `npm run dev` (en `frontend/`) |
| Ejecutar tests unitarios (backend) | `npm test` |
| Ejecutar pruebas E2E | `cd tests && pytest` |
| Generar backup DB | `mysqldump -u root -p contemos_juntos > backup.sql` |
| Deploy a Render (manual) | `git push render main` |

---

*Este manual está pensado para desarrolladores, administradores de sistemas y equipos de DevOps que necesiten comprender, mantener y escalar el proyecto Contemos Juntos.*

*Fecha de publicación: Mayo 2026*