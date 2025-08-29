# PM Jira - APIs para Gestión de Proyectos Audiovisuales

## Estructura del Proyecto

### Jerarquía
- **Proyecto** = Obra
- **Epics** = Escenas (Scene 1, Scene 2, etc.)
- **Tasks** = Elementos de cada escena (Ambiente, Objeto, Simulación, Secuencia)

### Formulario de Creación
- Nombre de la obra
- Fecha de inicio
- Fecha de fin
- Equipo asignado
- Número de escenas
- Por cada escena: nombre, ambientes, objetos, simulaciones, secuencias

## APIs de Jira Disponibles

### 1. Crear Proyecto
- **Endpoint**: `POST /rest/api/3/project`
- **Parámetros**: name, key, projectTypeKey, projectTemplateKey, description, leadAccountId

### 2. Crear Issues (Epics y Tasks)
- **Endpoint**: `POST /rest/api/3/issue`
- **Parámetros**: project, summary, issuetype, description, customfield_*
- **Epics**: issuetype = "Epic"
- **Tasks**: issuetype = "Task", parent = Epic ID

### 3. Gestión de Equipos
- **Usuarios**: `GET /rest/api/3/users`
- **Grupos**: `GET /rest/api/3/group`
- **Roles de Proyecto**: `/rest/api/3/project/{projectId}/role`
- **Equipos**: `/rest/api/3/team`

## Flujo de Creación Automática

1. Crear proyecto en Jira
2. Crear Epic para cada escena
3. Crear Tasks para cada elemento (ambiente, objeto, simulación, secuencia)
4. Establecer dependencias entre tareas
5. Configurar fechas y timeline

## Gantt y Timeline

### Lo que SÍ se puede hacer:
- Crear issues con fechas (duedate, startdate)
- Establecer dependencias (issuelinks)
- Configurar tiempo estimado

### Lo que NO se puede hacer:
- Generar Gantt visual via API
- Crear vistas personalizadas de Gantt

### Alternativas:
- Dependencias automáticas entre tareas
- Fechas calculadas automáticamente
- Gantt personalizado en la app sincronizado con Jira

## Consideraciones Técnicas

- Permisos de administrador de proyecto requeridos
- Rate limits en las APIs
- Validación de campos obligatorios
- Issues se crean en estado inicial del workflow

