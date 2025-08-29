## Plan Gratuito de Jira - APIs

### ✅ Lo que SÍ incluye:
- **APIs REST completas** para todas las funcionalidades básicas
- **Crear/editar proyectos** via API
- **Gestionar issues** (Epics, Tasks)
- **Gestión de usuarios** y equipos
- **Webhooks** para sincronización

### ❌ Limitaciones del Plan Gratuito:
- **Máximo 10 usuarios** en el proyecto
- **2GB de almacenamiento** para archivos
- **Sin soporte premium** (solo community)
- **Rate limits más estrictos** en las APIs

### 📊 Rate Limits por Plan

**Plan Gratuito:**
- **1000 requests por día** (no por minuto)
- **Burst limit**: 10 requests por minuto

**Plan Pago:**
- **10,000+ requests por día**
- **Burst limit**: 100+ requests por minuto

### 💡 Recomendación para tu Proyecto

**Para empezar:**
- El plan gratuito es **perfecto para desarrollo y pruebas**
- Puedes crear la funcionalidad completa
- Ideal para equipos pequeños (≤10 personas)

**Para producción:**
- Si tu equipo crece, necesitarás plan pago
- Los rate limits pueden ser limitantes
- Considerar upgrade cuando tengas más usuarios

### 🔧 Optimización para Plan Gratuito

1. **Cache local** de datos de Jira
2. **Sincronización por lotes** en lugar de tiempo real
3. **Minimizar requests** innecesarios
4. **Usar webhooks** para cambios importantes