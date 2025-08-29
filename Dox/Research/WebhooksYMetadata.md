# Detección de Proyectos Creados desde la App

## 🔍 **Opciones para Detectar Creación de Proyectos**

### **1. Webhooks de Jira (Recomendado)**

**¿Qué son?**
- Notificaciones automáticas que Jira envía a tu app cuando ocurren eventos
- Incluyen información sobre qué cambió y cuándo

**Configuración:**
```
POST /rest/webhooks/1.0/webhook
{
  "name": "Proyecto Creado",
  "url": "https://tuapp.com/webhook/jira",
  "events": ["project_created"],
  "filters": {
    "project-type": ["software", "business"]
  }
}
```

**Ventajas:**
- ✅ **Tiempo real** - notificación inmediata
- ✅ **Automático** - no necesitas polling
- ✅ **Eficiente** - solo cuando algo cambia

### **2. Polling Periódico**

**¿Cómo funciona?**
- Tu app consulta periódicamente la lista de proyectos
- Compara con la lista anterior para detectar cambios

**Implementación:**
```javascript
// Cada 5 minutos
setInterval(async () => {
  const projects = await jiraAPI.getProjects();
  const newProjects = detectNewProjects(projects, lastKnownProjects);
  
  if (newProjects.length > 0) {
    // Procesar nuevos proyectos
    processNewProjects(newProjects);
  }
}, 5 * 60 * 1000);
```

**Desventajas:**
- ❌ **No tiempo real** - delay de hasta 5 minutos
- ❌ **Ineficiente** - requests constantes
- ❌ **Rate limits** - puede agotar tu cuota

### **3. Identificación por Metadata**

**¿Cómo funciona?**
- Agregar campos personalizados a los proyectos que creas
- Marcar proyectos creados desde tu app

**Implementación:**
```javascript
// Al crear proyecto
const project = await jiraAPI.createProject({
  name: "Mi Proyecto",
  key: "MP001",
  customfield_10001: "created_from_app", // Campo personalizado
  customfield_10002: new Date().toISOString() // Timestamp
});
```

**Ventajas:**
- ✅ **Identificación clara** - sabes exactamente cuáles creaste
- ✅ **Información adicional** - timestamp, versión de app, etc.

## 💡 **Recomendación para tu Proyecto**

### **Combinación de Webhooks + Metadata:**

1. **Webhook** para detección en tiempo real
2. **Campo personalizado** para identificación segura
3. **Cache local** para proyectos conocidos

### **Flujo Recomendado:**

```
📱 Tu App crea proyecto
    ↓
🎯 Jira crea proyecto + metadata
    ↓
🔔 Webhook notifica a tu app
    ↓
📋 Tu app procesa el proyecto
    ↓
🗄️ Cache local se actualiza
```

## ⚠️ **Consideraciones Importantes**

- **Webhooks** requieren endpoint público HTTPS
- **Rate limits** pueden afectar polling
- **Metadata** solo funciona para proyectos que TÚ creas
- **Webhooks** pueden fallar (necesitas fallback)
