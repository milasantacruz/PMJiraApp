# Flujo Completo de la Aplicación - Estudios Audiovisuales

## 🎬 **Descripción General**

El proyecto pretende ser una aplicación dirigida principalmente a estudios de realización audiovisual que:
- Permite a usuarios cliente ingresar con credenciales de Jira
- Solo visualiza proyectos creados con la app
- Gestiona equipos y roles
- Crea proyectos rápidamente con plantillas
- Asigna tareas y responsabilidades
- Permite seguimiento y entrega de trabajos

## 🔄 **Flujo Completo de la Aplicación**

### **1. Autenticación y Acceso**
```
🔐 Usuario ingresa con credenciales de Jira
    ↓
📋 App verifica permisos y sincroniza datos
    ↓
🏠 Dashboard muestra solo proyectos creados con la app
```

### **2. Gestión de Equipos**
```
👥 Usuario crea equipo principal
    ↓
📧 Invita/agrega personas al equipo
    ↓
🔄 Sincroniza equipo con Jira (grupos/usuarios)
```

### **3. Creación de Proyectos**
```
📝 Formulario rápido con plantilla
    ↓
🎯 Genera estructura automática (Obra > Escenas > Tasks)
    ↓
⏰ Calcula fechas automáticamente
    ↓
🔄 Crea proyecto completo en Jira
```

### **4. Asignación y Roles**
```
👤 Asigna equipo al proyecto
    ↓
🎭 Define roles (Productor, Realizador, etc.)
    ↓
📋 Asigna Tasks a responsables específicos
    ↓
📅 Fija fechas de inicio y entrega
```

### **5. Flujo de Trabajo**
```
🎬 Realizadores ven tareas asignadas
    ↓
💬 Pueden hacer comentarios
    ↓
📤 Marcan trabajos como "entregados"
    ↓
✅ Productor revisa y aprueba
```

## 🔐 **Sistema de Permisos por Rol**

### **Productor (Usuario Cliente):**
- ✅ Crear y gestionar equipos
- ✅ Crear proyectos con plantillas
- ✅ Asignar roles y responsabilidades
- ✅ Asignar tareas a realizadores
- ✅ Fijar fechas y deadlines
- ✅ Revisar entregables
- ✅ Ver cronograma completo
- ✅ Modificar estructura del proyecto

### **Realizador (Miembro del Equipo):**
- ✅ Ver tareas asignadas
- ✅ Comentar en tareas
- ✅ Marcar trabajos como entregados
- ✅ Ver cronograma del proyecto
- ❌ NO puede crear proyectos
- ❌ NO puede asignar tareas
- ❌ NO puede modificar fechas

## 🏗️ **Arquitectura Técnica Recomendada**

### **Frontend:**
```
📱 Dashboard Principal
├── 🏠 Proyectos de la App
├── 👥 Gestión de Equipos
├── 📝 Crear Proyecto (Formulario)
├── 📊 Cronograma Visual
└── 📋 Gestión de Tareas
```

### **Backend:**
```
🔧 API de la App
├── 🔐 Autenticación Jira
├── 👥 Gestión de Equipos
├── 📋 Gestión de Proyectos
├── 🔄 Sincronización Jira
└── 📅 Generación de Cronogramas
```

### **Base de Datos:**
```
🗄️ DB Local
├── 👤 Usuarios y Roles
├── 👥 Equipos
├── 📋 Proyectos (Cache de Jira)
├── 📅 Tareas y Fechas
└── 🔄 Historial de Sincronización
```

## 🔄 **Sincronización con Jira**

### **Webhooks para:**
- Cambios en proyectos
- Actualizaciones de tareas
- Cambios de estado
- Nuevos comentarios

### **Sincronización Bidireccional:**
```
🔄 Tu App ↔️ Jira
├── Crear proyecto → Jira
├── Cambios en Jira → Tu App
├── Actualizar tareas → Jira
└── Estados de tareas → Tu App
```

## 🎯 **Ventajas de esta Arquitectura**

1. **Simplicidad**: Usuario solo necesita credenciales de Jira
2. **Control**: Solo ve proyectos creados con tu app
3. **Automatización**: Estructura y cronograma se generan automáticamente
4. **Flexibilidad**: Roles y permisos personalizables
5. **Sincronización**: Datos siempre actualizados entre app y Jira

## 📋 **Funcionalidades Clave**

- **Dashboard personalizado** para cada tipo de usuario
- **Formularios de creación rápida** con plantillas predefinidas
- **Gestión visual de equipos** y asignaciones
- **Cronograma interactivo** visible para todos
- **Sistema de comentarios** y seguimiento
- **Entrega y aprobación** de trabajos
- **Sincronización automática** con Jira
