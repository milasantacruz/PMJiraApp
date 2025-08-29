
🏗️ Arquitectura por Capas
1. Presentation Layer (UI)
React + TypeScript para componentes
Tailwind CSS para estilos responsivos
Zustand para estado global
Patrón BLoC para lógica de presentación
2. Domain Layer (Lógica de Negocio)
Entidades del dominio audiovisual
Casos de uso específicos del negocio
Interfaces de repositorios
Objetos de valor para identificación
3. Data Layer (Datos)
IndexedDB + Dexie.js para base de datos local
APIs de Jira para sincronización
Sistema de sincronización inteligente
Webhooks para cambios en tiempo real
4. Shared Layer (Compartido)
Tipos TypeScript comunes
Utilidades y helpers
Configuraciones centralizadas
Manejo de errores unificado
🎯 Características Clave de la Estructura
Arquitectura Limpia:
✅ Separación clara de responsabilidades
✅ Dependencias en una sola dirección
✅ Testeable y mantenible
✅ Escalable para futuras funcionalidades
PWA Ready:
✅ Service Workers para offline
✅ Manifest para instalación
✅ Iconos para todas las plataformas
✅ Cache inteligente de recursos
Integración Jira:
✅ OAuth 2.0 para autenticación
✅ APIs REST para operaciones
✅ Webhooks para sincronización
✅ Sincronización bidireccional inteligente
Base de Datos Local:
✅ IndexedDB para almacenamiento robusto
✅ Dexie.js para API simple
✅ Sincronización automática con Jira
✅ Funcionalidad offline completa

📁 PM-Studio-Audiovisual/
├── 📁 src/
│   ├── 📁 presentation/           # Capa de Presentación (UI)
│   │   ├── �� components/        # Componentes React reutilizables
│   │   │   ├── 📁 common/        # Componentes básicos
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Modal.tsx
│   │   │   │   ├── Loading.tsx
│   │   │   │   └── ErrorBoundary.tsx
│   │   │   ├── 📁 forms/         # Formularios específicos
│   │   │   │   ├── ProjectForm.tsx
│   │   │   │   ├── TeamForm.tsx
│   │   │   │   ├── TaskForm.tsx
│   │   │   └── 📁 auth/          # Componentes de autenticación
│   │   │       ├── JiraLogin.tsx
│   │   │       └── AuthCallback.tsx
│   │   ├── �� pages/             # Páginas principales
│   │   │   ├── �� auth/          # Páginas de autenticación
│   │   │   │   ├── LoginPage.tsx
│   │   │   │   └── CallbackPage.tsx
│   │   │   ├── 📁 dashboard/     # Dashboard principal
│   │   │   │   ├── DashboardPage.tsx
│   │   │   │   ├── ProjectCard.tsx
│   │   │   │   ├── TeamCard.tsx
│   │   │   │   └── StatsWidget.tsx
│   │   │   ├── 📁 projects/      # Gestión de proyectos
│   │   │   │   ├── ProjectsPage.tsx
│   │   │   │   ├── ProjectDetailPage.tsx
│   │   │   │   ├── CreateProjectPage.tsx
│   │   │   │   └── ProjectTimeline.tsx
│   │   │   ├── 📁 teams/         # Gestión de equipos
│   │   │   │   ├── TeamsPage.tsx
│   │   │   │   ├── TeamDetailPage.tsx
│   │   │   │   └── InviteMembers.tsx
│   │   │   └── 📁 tasks/         # Gestión de tareas
│   │   │       ├── TasksPage.tsx
│   │   │       ├── TaskDetailPage.tsx
│   │   │       └── TaskBoard.tsx
│   │   ├── �� hooks/             # Custom hooks
│   │   │   ├── useAuth.ts
│   │   │   ├── useProjects.ts
│   │   │   ├── useTeams.ts
│   │   │   ├── useSync.ts
│   │   │   └── useOffline.ts
│   │   ├── �� stores/            # Estado global (Zustand)
│   │   │   ├── authStore.ts
│   │   │   ├── projectStore.ts
│   │   │   ├── teamStore.ts
│   │   │   └── syncStore.ts
│   │   └── �� blocs/             # Patrón BLoC
│   │       ├── 📁 project/
│   │       │   ├── project_bloc.ts
│   │       │   ├── project_event.ts
│   │       │   └── project_state.ts
│   │       ├── 📁 team/
│   │       │   ├── team_bloc.ts
│   │       │   ├── team_event.ts
│   │       │   └── team_state.ts
│   │       └── 📁 sync/
│   │           ├── sync_bloc.ts
│   │           ├── sync_event.ts
│   │           └── sync_state.ts
│   ├── 📁 domain/                 # Capa de Dominio (Lógica de Negocio)
│   │   ├── 📁 entities/           # Entidades del dominio
│   │   │   ├── Project.ts
│   │   │   ├── Scene.ts
│   │   │   ├── Task.ts
│   │   │   ├── User.ts
│   │   │   ├── Team.ts
│   │   │   └── SyncLog.ts
│   │   ├── 📁 usecases/           # Casos de uso
│   │   │   ├── �� project/
│   │   │   │   ├── CreateProject.ts
│   │   │   │   ├── UpdateProject.ts
│   │   │   │   ├── DeleteProject.ts
│   │   │   │   └── GetProject.ts
│   │   │   ├── 📁 team/
│   │   │   │   ├── CreateTeam.ts
│   │   │   │   ├── InviteMember.ts
│   │   │   │   └── ManageTeam.ts
│   │   │   ├── 📁 task/
│   │   │   │   ├── CreateTask.ts
│   │   │   │   ├── AssignTask.ts
│   │   │   │   └── UpdateTaskStatus.ts
│   │   │   └── 📁 sync/
│   │   │       ├── SyncWithJira.ts
│   │   │       ├── ResolveConflicts.ts
│   │   │       └── HandleWebhooks.ts
│   │   ├── 📁 repositories/       # Interfaces de repositorios
│   │   │   ├── ProjectRepository.ts
│   │   │   ├── TeamRepository.ts
│   │   │   ├── TaskRepository.ts
│   │   │   ├── UserRepository.ts
│   │   │   └── SyncRepository.ts
│   │   └── �� valueobjects/      # Objetos de valor
│   │       ├── ProjectId.ts
│   │       ├── TeamId.ts
│   │       ├── TaskId.ts
│   │       └── UserId.ts
│   ├── 📁 data/                   # Capa de Datos
│   │   ├── 📁 database/           # Base de datos local (IndexedDB + Dexie)
│   │   │   ├── Database.ts        # Configuración principal
│   │   │   ├── migrations/        # Migraciones de esquema
│   │   │   │   ├── v1.ts
│   │   │   │   └── v2.ts
│   │   │   └── schemas/           # Esquemas de tablas
│   │   │       ├── ProjectSchema.ts
│   │   │       ├── SceneSchema.ts
│   │   │       ├── TaskSchema.ts
│   │   │       └── UserSchema.ts
│   │   ├── 📁 repositories/       # Implementaciones de repositorios
│   │   │   ├── 📁 local/          # Repositorios locales
│   │   │   │   ├── LocalProjectRepository.ts
│   │   │   │   ├── LocalTeamRepository.ts
│   │   │   │   ├── LocalTaskRepository.ts
│   │   │   │   └── LocalUserRepository.ts
│   │   │   ├── 📁 jira/           # Repositorios de Jira
│   │   │   │   ├── JiraProjectRepository.ts
│   │   │   │   ├── JiraTaskRepository.ts
│   │   │   │   ├── JiraUserRepository.ts
│   │   │   └── 📁 hybrid/         # Repositorios híbridos
│   │   │       ├── HybridProjectRepository.ts
│   │   │       └── HybridTaskRepository.ts
│   │   ├── 📁 services/           # Servicios de datos
│   │   │   ├── 📁 auth/           # Servicios de autenticación
│   │   │   │   ├── JiraAuthService.ts
│   │   │   │   ├── TokenManager.ts
│   │   │   │   └── OAuthService.ts
│   │   │   ├── 📁 sync/           # Servicios de sincronización
│   │   │   │   ├── SyncService.ts
│   │   │   │   ├── SyncQueue.ts
│   │   │   │   ├── ConflictResolver.ts
│   │   │   │   ├── SyncScheduler.ts
│   │   │   │   ├── SyncLogger.ts
│   │   │   │   ├── LocalToJiraSync.ts
│   │   │   │   └── JiraToLocalSync.ts
│   │   │   ├── 📁 webhook/        # Servicios de webhooks
│   │   │   │   ├── WebhookService.ts
│   │   │   │   └── WebhookHandler.ts
│   │   │   └── 📁 jira/           # Servicios de Jira
│   │   │       ├── JiraAPIService.ts
│   │   │       ├── JiraProjectService.ts
│   │   │       └── JiraTaskService.ts
│   │   ├── 📁 datasources/        # Fuentes de datos
│   │   │   ├── JiraAPI.ts         # Cliente API de Jira
│   │   │   ├── LocalStorage.ts    # Almacenamiento local
│   │   │   └── IndexedDB.ts       # Base de datos local
│   │   └── 📁 models/             # Modelos de datos
│   │       ├── ProjectModel.ts
│   │       ├── TaskModel.ts
│   │       ├── UserModel.ts
│   │       └── TeamModel.ts
│   ├── 📁 shared/                 # Código compartido
│   │   ├── 📁 types/              # Tipos TypeScript
│   │   │   ├── common.ts
│   │   │   ├── api.ts
│   │   │   ├── entities.ts
│   │   │   └── events.ts
│   │   ├── 📁 utils/              # Utilidades
│   │   │   ├── constants.ts
│   │   │   ├── helpers.ts
│   │   │   ├── validators.ts
│   │   │   ├── formatters.ts
│   │   │   └── encryption.ts
│   │   ├── 📁 config/             # Configuraciones
│   │   │   ├── app.config.ts
│   │   │   ├── jira.config.ts
│   │   │   ├── database.config.ts
│   │   │   └── pwa.config.ts
│   │   └── 📁 errors/             # Manejo de errores
│   │       ├── AppError.ts
│   │       ├── ValidationError.ts
│   │       ├── SyncError.ts
│   │       └── JiraError.ts
│   ├── 📁 assets/                 # Recursos estáticos
│   │   ├── 📁 images/             # Imágenes
│   │   │   ├── logo.svg
│   │   │   ├── icons/
│   │   │   └── backgrounds/
│   │   ├── 📁 styles/             # Estilos globales
│   │   │   ├── globals.css
│   │   │   ├── tailwind.css
│   │   │   └── components.css
│   │   └── 📁 fonts/              # Fuentes
│   ├── 📁 App.tsx                 # Componente principal
│   ├── 📁 main.tsx                # Punto de entrada
│   └── 📁 index.css               # Estilos principales
├── 📁 public/                     # Archivos públicos
│   ├── 📁 icons/                  # Iconos PWA
│   │   ├── icon-192x192.png
│   │   ├── icon-512x512.png
│   │   ├── apple-touch-icon.png
│   │   └── favicon.ico
│   ├── 📁 manifest/               # Manifest PWA
│   │   └── manifest.json
│   ├── 📁 sw/                     # Service Workers
│   │   ├── sw.js
│   │   └── workbox-config.js
│   └── 📁 robots.txt              # SEO
├── 📁 docs/                       # Documentación
│   ├── 📁 api/                    # Documentación de API
│   ├── 📁 deployment/             # Guías de despliegue
│   └── 📁 user-guide/             # Manual de usuario
├── 📁 tests/                      # Pruebas
│   ├── 📁 unit/                   # Pruebas unitarias
│   ├── 📁 integration/            # Pruebas de integración
│   └── 📁 e2e/                    # Pruebas end-to-end
├── 📁 scripts/                    # Scripts de build y deploy
│   ├── build.sh
│   ├── deploy.sh
│   └── setup.sh
├── 📁 .github/                    # GitHub Actions
│   └── �� workflows/
│       ├── ci.yml
│       └── deploy.yml
├── 📁 package.json                # Dependencias y scripts
├── 📁 vite.config.ts              # Configuración de Vite
├── �� tailwind.config.js          # Configuración de Tailwind
├── 📁 tsconfig.json               # Configuración de TypeScript
├── 📁 .env                        # Variables de entorno
├── 📁 .env.example                # Ejemplo de variables
├── 📁 .gitignore                  # Archivos ignorados por Git
├── 📁 README.md                   # Documentación del proyecto
└── 📁 LICENSE                     # Licencia del proyecto