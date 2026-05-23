# MANUAL DE USUARIO FINAL
## Sistema: Contemos Juntos
### Versión 1.0 - Mayo 2026

---

## ÍNDICE

1. [Introducción](#1-introducción)
2. [Objetivos del Sistema](#2-objetivos-del-sistema)
3. [Funcionalidades Principales](#3-funcionalidades-principales)
4. [Roles de Usuario](#4-roles-de-usuario)
5. [Guía de Uso](#5-guía-de-uso)
    - 5.1. Inicio de Sesión
    - 5.2. Panel Principal (Dashboard)
    - 5.3. Gestión de Familias
    - 5.4. Gestión de Personas
    - 5.5. Control de Inventario
    - 5.6. Registro de Censos
    - 5.7. Registro de Entregas
    - 5.8. Reportes y Auditoría
6. [Seguridad del Sistema](#6-seguridad-del-sistema)
7. [Soporte Técnico](#7-soporte-técnico)

---

## 1. INTRODUCCIÓN

**Contemos Juntos** es una plataforma web diseñada para gestionar, inventariar, auditar y distribuir ayudas humanitarias de manera centralizada, transparente y eficiente. El sistema permite a las organizaciones humanitarias:

- Controlar el inventario de recursos (alimentos, medicinas, ropa, artículos de higiene, etc.)
- Registrar familias beneficiarias y sus miembros
- Realizar entregas con trazabilidad completa
- Prevenir duplicidad de ayudas (una familia = una ayuda por período)
- Generar comprobantes auditables en formato PDF
- Obtener reportes detallados de distribución y cobertura

---

## 2. OBJETIVOS DEL SISTEMA

### 🎯 Objetivo Principal
Proporcionar una herramienta integral para la gestión humanitaria que garantice transparencia, eficiencia y trazabilidad en la distribución de ayudas a familias necesitadas.

### 📌 Objetivos Específicos

| N° | Objetivo | Descripción |
|----|----------|-------------|
| 1 | **Gestión de Familias** | Registrar y mantener actualizada la información de familias beneficiarias, incluyendo su composición familiar. |
| 2 | **Control de Inventario** | Llevar un registro preciso de entradas y salidas de recursos humanitarios. |
| 3 | **Distribución Transparente** | Registrar cada entrega con fecha, beneficiario, tipo y cantidad de ayuda entregada. |
| 4 | **Prevención de Duplicidad** | Evitar que una familia reciba múltiples ayudas dentro del mismo período de distribución. |
| 5 | **Generación de Reportes** | Proporcionar datos precisos para análisis, toma de decisiones y rendición de cuentas. |
| 6 | **Seguridad de la Información** | Proteger la información sensible mediante autenticación robusta y control de acceso por roles. |
| 7 | **Auditabilidad** | Generar comprobantes PDF que sirvan como documentos oficiales de cada entrega realizada. |

---

## 3. FUNCIONALIDADES PRINCIPALES

### 🔹 Gestión de Familias
- Registrar nuevas familias beneficiarias con código único de identificación
- Agregar, editar o eliminar miembros pertenecientes a cada familia
- Actualizar información de contacto, dirección y estado
- Consultar el historial completo de ayudas recibidas por cada familia
- Buscar y filtrar familias por múltiples criterios

### 🔹 Gestión de Personas
- Registrar miembros individuales de las familias
- Asignar parentesco (madre, padre, hijo, abuelo, etc.)
- Documentar información personal: nombre, apellido, número de documento
- Consultar el perfil completo de cada persona beneficiaria

### 🔹 Control de Inventario
- Registrar ingresos de nuevos recursos humanitarios
- Clasificar recursos por tipo de ayuda (alimentos, medicinas, ropa, etc.)
- Controlar salidas por concepto de entregas
- Monitorear niveles de stock en tiempo real
- Gestionar números de lote y fechas de vencimiento

### 🔹 Registro de Censos
- Realizar evaluaciones periódicas de las familias
- Documentar información socioeconómica relevante
- Asociar censos a familias específicas
- Consultar historial de evaluaciones realizadas

### 🔹 Registro de Entregas
- Asignar ayuda humanitaria a familias específicas
- Validar automáticamente que la familia no haya recibido ayuda en el período vigente
- Verificar disponibilidad de stock antes de confirmar entrega
- Generar comprobantes PDF con un solo clic
- Marcar entregas como completadas o anuladas

### 🔹 Reportes y Auditoría
- Reportes de distribución por período de tiempo
- Reportes por tipo de ayuda entregada
- Informes de auditoría con trazabilidad completa
- Reporte de duplicidad (familias que intentaron recibir ayuda múltiple)
- Exportación en formato PDF para archivo oficial

---

## 4. ROLES DE USUARIO

El sistema cuenta con cuatro roles de usuario, cada uno con permisos específicos:

### 👤 Administrador
| Permiso | Acceso |
|---------|--------|
| Gestión de Usuarios | ✅ Crear, editar, eliminar usuarios |
| Gestión de Familias | ✅ Acceso completo |
| Gestión de Inventario | ✅ Acceso completo |
| Registro de Entregas | ✅ Acceso completo |
| Reportes | ✅ Acceso completo |
| Panel de Control | ✅ Visualización total |

### 👤 Operador
| Permiso | Acceso |
|---------|--------|
| Gestión de Familias | ✅ Crear, editar y consultar |
| Gestión de Personas | ✅ Crear, editar y consultar |
| Gestión de Inventario | ✅ Registrar ingresos y salidas |
| Registro de Entregas | ✅ Completo |
| Reportes | ✅ Solo lectura |
| Gestión de Usuarios | ❌ Sin acceso |

### 👤 Donante
| Permiso | Acceso |
|---------|--------|
| Dashboard Personal | ✅ Ver estadísticas de sus donaciones |
| Reportes de Impacto | ✅ Consultar |
| Gestión de Familias | ❌ Sin acceso |
| Inventario | ❌ Sin acceso |

### 👤 Auditor
| Permiso | Acceso |
|---------|--------|
| Reportes | ✅ Acceso completo |
| Auditoría de Entregas | ✅ Consultar |
| Trazabilidad | ✅ Completa |
| Exportar Reportes | ✅ Permitido |
| Edición de Datos | ❌ Solo lectura |

---

## 5. GUÍA DE USO

### 5.1. INICIO DE SESIÓN

1. Abra su navegador web (Google Chrome, Mozilla Firefox, Microsoft Edge o Safari)
2. Acceda a la URL de la aplicación: `http://localhost:5173` (desarrollo) o la URL proporcionada por su administrador
3. En la página de inicio, haga clic en el botón **"Iniciar Sesión"**
4. Ingrese las credenciales proporcionadas por el administrador:
   - **Correo electrónico**: su usuario registrado
   - **Contraseña**: la clave asignada
5. Haga clic en **"Entrar"**
6. El sistema lo redirigirá automáticamente al panel principal según su rol

> ⚠️ **Nota**: Si olvida su contraseña, contacte al administrador del sistema para su restablecimiento.

**Credenciales de prueba por defecto:**

| Rol | Correo | Contraseña |
|-----|--------|------------|
| Administrador | admin@contemosjuntos.com | admin123 |
| Operador | operador@contemosjuntos.com | oper123 |
| Donante | donante@contemosjuntos.com | donante123 |
| Auditor | auditor@contemosjuntos.com | auditor123 |

---

### 5.2. PANEL PRINCIPAL (Dashboard)

Una vez autenticado, el usuario accede al **Dashboard**, que muestra:

- **Tarjetas Resumen**:
  - Total de familias registradas
  - Total de personas beneficiarias
  - Recursos disponibles en inventario
  - Entregas realizadas en el período actual
  - Entregas pendientes

- **Gráficos de Distribución** (según rol):
  - Distribución por tipo de ayuda
  - Cobertura por período
  - Evolución de entregas

- **Accesos Rápidos**:
  - Botones directos a las secciones más utilizadas según el rol del usuario

---

### 5.3. GESTIÓN DE FAMILIAS

#### Registrar Nueva Familia
1. En el menú lateral, haga clic en **"Familias"**
2. Seleccione **"Registrar Nueva Familia"**
3. Complete el formulario con:
   - **Código de familia**: Identificador único asignado por la organización
   - **Dirección**: Ubicación de la familia
   - **Teléfono de contacto**: Número telefónico principal
   - **Persona de contacto**: Nombre del representante familiar
   - **Estado**: Activa o Inactiva
4. Haga clic en **"Guardar"**

#### Agregar Miembros a la Familia
1. En la lista de familias, haga clic en el botón **"Ver"** de la familia deseada
2. Vaya a la pestaña **"Miembros"**
3. Haga clic en **"Agregar Miembro"**
4. Complete los datos del miembro:
   - Nombres completos
   - Apellidos completos
   - Número de documento de identidad
   - Parentesco con el representante familiar
   - Fecha de nacimiento
5. Haga clic en **"Guardar"**

#### Editar Información de Familia
1. Busque la familia en la lista
2. Haga clic en el ícono de **editar** (lápiz)
3. Modifique los campos necesarios
4. Haga clic en **"Actualizar"**

---

### 5.4. GESTIÓN DE PERSONAS

1. En el menú lateral, haga clic en **"Personas"**
2. Para registrar una nueva persona, haga clic en **"Registrar Persona"**
3. Complete el formulario:
   - Nombres
   - Apellidos
   - Número de documento de identidad
   - Parentesco (seleccione de la lista desplegable)
   - Familia asociada (seleccione del listado)
4. Haga clic en **"Guardar"**

> 💡 **Consejo**: Las personas también pueden agregarse directamente desde la vista de edición de una familia.

---

### 5.5. CONTROL DE INVENTARIO

#### Registrar Ingreso de Recursos
1. En el menú lateral, haga clic en **"Inventario"**
2. Seleccione **"Registrar Ingreso"**
3. Complete los datos:
   - **Tipo de ayuda**: Seleccione la categoría (alimentos, medicinas, ropa, artículos de higiene, etc.)
   - **Descripción**: Detalle específico del recurso
   - **Cantidad**: Número de unidades recibidas
   - **Número de lote**: Identificador del lote
   - **Fecha de vencimiento**: Si el producto tiene fecha de caducidad
   - **Fecha de ingreso**: Fecha de recepción
4. Haga clic en **"Guardar"**

#### Registrar Salida (Entrega)
1. En **"Inventario"**, seleccione **"Registrar Salida"**
2. Indique:
   - **Familia beneficiaria**: Busque por código o nombre
   - **Tipo de ayuda**: Seleccione el recurso a entregar
   - **Cantidad**: Número de unidades a entregar
3. El sistema validará automáticamente:
   - ✅ Disponibilidad de stock suficiente
   - ✅ Que la familia no haya recibido ayuda en el período vigente
4. Confirme la salida

---

### 5.6. REGISTRO DE CENSOS

1. En el menú lateral, haga clic en **"Censos"**
2. Seleccione **"Nuevo Censo"**
3. Seleccione la familia a evaluar
4. Complete la información del censo:
   - Fecha de evaluación
   - Composición familiar
   - Condiciones socioeconómicas
   - Necesidades identificadas
5. Haga clic en **"Guardar"**

---

### 5.7. REGISTRO DE ENTREGAS

1. En el menú lateral, haga clic en **"Entregas"**
2. Seleccione **"Nueva Entrega"**
3. Busque la familia beneficiaria por:
   - Código de familia
   - Nombre del representante
   - Número de documento
4. El sistema mostrará:
   - Información de la familia
   - Última fecha de entrega realizada
   - Período de entrega vigente
   - Estado de elegibilidad
5. Seleccione los recursos a entregar del inventario disponible
6. Confirme los detalles y haga clic en **"Generar Entrega"**

#### Generación de Comprobante
- Automáticamente se generará un **comprobante PDF** con:
  - Fecha y hora de la entrega
  - Datos de la familia beneficiaria
  - Detalle de los recursos entregados
  - Número de lote y cantidades
  - Código de verificación único
- El comprobante puede **descargarse** o **imprimirse** directamente desde el navegador

---

### 5.8. REPORTES Y AUDITORÍA

#### Generar un Reporte
1. En el menú lateral, haga clic en **"Reportes"**
2. Seleccione el tipo de reporte deseado:

| Tipo de Reporte | Contenido |
|-----------------|-----------|
| **Distribución por Período** | Familias atendidas en un rango de fechas determinado |
| **Reporte de Auditoría** | Detalle completo de todas las entregas con validaciones realizadas |
| **Estado de Inventario** | Resumen del stock actual por categoría de ayuda |
| **Reporte de Duplicidad** | Familias que intentaron recibir ayuda múltiple en el mismo período |
| **Reporte por Tipo de Ayuda** | Distribución filtrada por categoría de recurso |
| **Cobertura General** | Estadísticas globales de beneficiarios y recursos distribuidos |

3. Configure los filtros:
   - Rango de fechas
   - Tipo de ayuda
   - Familia específica (opcional)
   - Período de entrega
4. Haga clic en **"Generar Reporte"**
5. El reporte se descargará en formato **PDF** listo para archivo oficial

---

## 6. SEGURIDAD DEL SISTEMA

### 🔐 Protección de Cuenta
- Su contraseña se almacena de forma segura utilizando cifrado **bcrypt**
- Las sesiones se gestionan mediante tokens **JWT** con vigencia de **8 horas**
- Después de 8 horas de inactividad, deberá iniciar sesión nuevamente

### 🛡️ Protección de Datos
- Todas las comunicaciones entre su navegador y el sistema están protegidas
- El sistema implementa protección contra accesos no autorizados
- Se registran todos los intentos de acceso para auditoría

### ⚠️ Buenas Prácticas de Seguridad
- No comparta sus credenciales con otras personas
- Cierre sesión al finalizar su jornada de trabajo
- Notifique al administrador si detecta actividad sospechosa
- Utilice contraseñas robustas (mínimo 8 caracteres con letras, números y símbolos)

---

## 7. SOPORTE TÉCNICO

### 🆘 Problemas Comunes y Soluciones

| Problema | Causa Posible | Solución |
|----------|---------------|----------|
| No puedo iniciar sesión | Credenciales incorrectas | Verifique correo y contraseña. Contacte al administrador |
| La página no carga | Servidor no disponible | Espere unos minutos y reintente. Contacte a soporte |
| Error al registrar familia | Campos obligatorios incompletos | Revise que todos los campos marcados con * estén completos |
| Stock no se actualiza | Demora en sincronización | Espere 1-2 minutos y recargue la página |
| No puedo generar PDF | Bloqueador de ventanas emergentes | Desactive el bloqueador de pop-ups para el sitio |
| Sesión expirada | Tiempo de inactividad | Inicie sesión nuevamente |

### 📞 Contacto de Soporte

| Canal | Detalle |
|-------|---------|
| **Correo Electrónico** | soporte@contemosjuntos.com |
| **Teléfono** | +1 234 567 890 |
| **Horario de Atención** | Lunes a Viernes, 8:00 AM - 5:00 PM |

### 📚 Recursos Adicionales
- Preguntas Frecuentes (FAQ) disponibles en la sección de ayuda
- Tutoriales en video dentro de la plataforma
- Este manual de usuario como referencia completa

---

*Documento generado para el Sistema Contemos Juntos - Versión 1.0*
*fecha: Mayo 2026*