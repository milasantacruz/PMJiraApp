# Servicios de Jira por Categoría del Flujo

## 🔐 **1. Autenticación y Acceso**

| Endpoint Jira | Método/Función | Caso de Uso |
|---------------|----------------|--------------|
| `GET /rest/api/3/myself` | `getCurrentUser()` | Obtener información del usuario autenticado |
| `GET /rest/api/3/project` | `getUserProjects()` | Listar proyectos accesibles para el usuario |
| `GET /rest/api/3/project/{projectId}` | `getProjectDetails(projectId)` | Obtener detalles específicos de un proyecto |
| `GET /rest/api/3/project/{projectId}/role` | `getProjectRoles(projectId)` | Obtener roles del usuario en el proyecto |
| `GET /rest/api/3/user` | `searchUser(query)` | Buscar usuarios por nombre/email |

## 👥 **2. Gestión de Equipos**

| Endpoint Jira | Método/Función | Caso de Uso |
|---------------|----------------|--------------|
| `GET /rest/api/3/group` | `getGroups()` | Listar grupos existentes en Jira |
| `POST /rest/api/3/group` | `createGroup(groupName)` | Crear nuevo grupo para el equipo |
| `POST /rest/api/3/group/user` | `addUserToGroup(groupName, username)` | Agregar usuario al grupo |
| `DELETE /rest/api/3/group/user` | `removeUserFromGroup(groupName, username)` | Remover usuario del grupo |
| `GET /rest/api/3/group/member` | `getGroupMembers(groupName)` | Obtener miembros de un grupo |
| `POST /rest/api/3/project/{projectId}/role/{roleId}` | `assignUserToProjectRole(projectId, roleId, username)` | Asignar usuario a rol específico del proyecto |

## 📝 **3. Creación de Proyectos**

| Endpoint Jira | Método/Función | Caso de Uso |
|---------------|----------------|--------------|
| `POST /rest/api/3/project` | `createProject(projectData)` | Crear nuevo proyecto en Jira |
| `POST /rest/api/3/issue` | `createEpic(projectKey, epicData)` | Crear Epic para escena del proyecto |
| `POST /rest/api/3/issue` | `createTask(projectKey, taskData, parentEpicId)` | Crear Task para elemento de escena |
| `POST /rest/api/3/issue/{issueId}/links` | `createIssueLink(sourceId, targetId, linkType)` | Crear dependencias entre tareas |
| `PUT /rest/api/3/issue/{issueId}` | `updateIssueDates(issueId, startDate, dueDate)` | Establecer fechas de inicio y fin |
| `GET /rest/api/3/issuetype` | `getIssueTypes()` | Obtener tipos de issues disponibles |

## 🎭 **4. Asignación y Roles**

| Endpoint Jira | Método/Función | Caso de Uso |
|---------------|----------------|--------------|
| `PUT /rest/api/3/issue/{issueId}` | `assignIssue(issueId, assignee)` | Asignar tarea a usuario específico |
| `PUT /rest/api/3/issue/{issueId}` | `setIssuePriority(issueId, priority)` | Establecer prioridad de la tarea |
| `PUT /rest/api/3/issue/{issueId}` | `setIssueLabels(issueId, labels)` | Agregar etiquetas para categorización |
| `POST /rest/api/3/issue/{issueId}/watchers` | `addWatcher(issueId, username)` | Agregar observador a la tarea |
| `PUT /rest/api/3/issue/{issueId}` | `setCustomFields(issueId, customFields)` | Establecer campos personalizados |
| `GET /rest/api/3/project/{projectId}/components` | `getProjectComponents(projectId)` | Obtener componentes del proyecto |

## 🎬 **5. Flujo de Trabajo**

| Endpoint Jira | Método/Función | Caso de Uso |
|---------------|----------------|--------------|
| `GET /rest/api/3/issue/{issueId}` | `getIssueDetails(issueId)` | Obtener detalles completos de la tarea |
| `POST /rest/api/3/issue/{issueId}/comment` | `addComment(issueId, comment)` | Agregar comentario a la tarea |
| `PUT /rest/api/3/issue/{issueId}` | `updateIssueStatus(issueId, newStatus)` | Cambiar estado de la tarea |
| `POST /rest/api/3/issue/{issueId}/attachments` | `addAttachment(issueId, file)` | Adjuntar archivo de entrega |
| `GET /rest/api/3/issue/{issueId}/comment` | `getIssueComments(issueId)` | Obtener historial de comentarios |
| `PUT /rest/api/3/issue/{issueId}` | `updateIssueProgress(issueId, progress)` | Actualizar progreso de la tarea |
| `GET /rest/api/3/issue/{issueId}/worklog` | `getWorkLog(issueId)` | Obtener registro de trabajo |
| `POST /rest/api/3/issue/{issueId}/worklog` | `addWorkLog(issueId, timeSpent, comment)` | Registrar tiempo trabajado |

## 🔄 **Webhooks y Sincronización**

| Endpoint Jira | Método/Función | Caso de Uso |
|---------------|----------------|--------------|
| `POST /rest/webhooks/1.0/webhook` | `createWebhook(webhookConfig)` | Crear webhook para sincronización |
| `GET /rest/webhooks/1.0/webhook` | `getWebhooks()` | Listar webhooks existentes |
| `DELETE /rest/webhooks/1.0/webhook/{webhookId}` | `deleteWebhook(webhookId)` | Eliminar webhook |
| `GET /rest/api/3/issue/{issueId}/changelog` | `getIssueChangelog(issueId)` | Obtener historial de cambios |
| `GET /rest/api/3/project/{projectId}/versions` | `getProjectVersions(projectId)` | Obtener versiones del proyecto |
