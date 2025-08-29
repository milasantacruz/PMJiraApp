🏢 JERARQUÍA COMPLETA EN JIRA:


1. Nivel Global (Atlassian):

�� Atlassian Account
├── �� Usuario Individual
└── 🏢 Organización (Organization)

2. Nivel Organización:

🏢 Organización (ej: "Mi Estudio Audiovisual")
├── 👥 Usuarios (Members)
├── 🔑 Licencias
├── ⚙️ Configuración global
└── �� Analytics

3. Nivel Producto (Jira):

📋 Jira Software/Cloud
├── ��️ Instancia (ej: "miesudio.atlassian.net")
├── 👥 Usuarios de la instancia
├── �� Permisos globales
└── ⚙️ Configuración de la instancia


4. Nivel Proyecto:

�� Proyecto (ej: "Película XYZ")
├── �� Usuarios asignados al proyecto
├── 🏷️ Roles del proyecto
├── 📋 Issues (Epics, Tasks, etc.)
└── ⚙️ Configuración del proyecto


5. Nivel Equipo:

👥 Equipo (ej: "Equipo de Animación")
├── 👤 Miembros del equipo
├── 🎯 Proyectos asignados
├── 📊 Capacidad del equipo
└── ⚙️ Configuración del equipo




�� PERMISOS Y ACCESO:
Jerarquía de Permisos:
👑 Administrador de Organización
├── �� Administrador de Jira
│   ├── 👥 Administrador de Proyecto
│   │   ├── �� Usuario con permisos específicos
│   │   └── �� Usuario básico
│   └── 👤 Usuario de Jira
└── 👤 Usuario de la organización


🎯 EN TU APP:
Estructura Recomendada:

👤 Usuario (autenticado con OAuth)
├── 🏢 Organización (su estudio)
├── 👥 Equipos (que crea/gestiona)
├── �� Proyectos (que crea/gestiona)
└── �� Tareas (que asigna/gestiona)