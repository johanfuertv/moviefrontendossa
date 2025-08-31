# 🎬 CineMax - Sistema de Gestión de Cine

Una aplicación web moderna y escalable para la gestión completa de un cine, desarrollada con Angular 20 y siguiendo las mejores prácticas de desarrollo.

## ✨ Características Principales

### 🎭 Catálogo de Películas
- **Vista Pública**: Cualquier usuario puede ver el catálogo completo
- **Búsqueda Avanzada**: Filtros por título, género, clasificación y estado
- **Información Detallada**: Póster, título, sinopsis, duración, género, clasificación y precio
- **Diseño Responsivo**: Mobile-first y totalmente adaptativo

### 👤 Gestión de Usuarios
- **Registro Personalizado**: Formulario completo con validaciones
- **Sistema de Login/Logout**: Autenticación JWT segura
- **Perfil de Usuario**: Historial completo de compras y estadísticas
- **Almacenamiento Local**: Tokens guardados en LocalStorage

### 🎫 Sistema de Compras
- **Flujo Completo**: Selección → Pago → Confirmación → Recibo
- **Métodos de Pago**: Tarjeta de crédito/débito, PayPal, transferencia bancaria, efectivo
- **Simulación de Pago**: Proceso simulado para demostración
- **Restricción de Acceso**: Solo usuarios registrados pueden comprar

### 🔧 Panel de Administración
- **CRUD de Películas**: Crear, editar, eliminar y gestionar estado
- **Gestión de Pósters**: Subida de imágenes con fallback local
- **Consulta de Ventas**: Reportes detallados de compras realizadas
- **Gestión de Clientes**: Administración de usuarios registrados

## 🚀 Tecnologías Utilizadas

### Frontend
- **Angular 20**: Framework principal con componentes standalone
- **TypeScript**: Tipado estático y mejores prácticas
- **Angular Material**: Componentes UI modernos y accesibles
- **Tailwind CSS**: Framework CSS utility-first para diseño responsive
- **RxJS**: Programación reactiva y manejo de estado

### Arquitectura
- **Componentes Standalone**: Sin NgModules para mejor tree-shaking
- **Lazy Loading**: Carga diferida de rutas para mejor rendimiento
- **Signals**: Estado reactivo moderno de Angular
- **Guards e Interceptors**: Seguridad y manejo de requests HTTP
- **Servicios Singleton**: Arquitectura de servicios centralizada

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── components/          # Componentes compartidos
│   ├── core/               # Lógica central de la aplicación
│   │   ├── guards/         # Guards de autenticación y autorización
│   │   ├── interceptors/   # Interceptores HTTP
│   │   ├── models/         # Interfaces y tipos TypeScript
│   │   └── services/       # Servicios de negocio
│   ├── pages/              # Páginas principales
│   │   ├── admin/          # Panel de administración
│   │   ├── checkout/       # Proceso de compra
│   │   ├── home/           # Página principal
│   │   ├── login/          # Autenticación
│   │   ├── movie-detail/   # Detalle de película
│   │   ├── register/       # Registro de usuario
│   │   └── user-profile/   # Perfil de usuario
│   └── shared/             # Componentes reutilizables
│       └── components/     # Spinner, Modal, Toast
├── assets/                 # Recursos estáticos
├── environments/           # Configuración por entorno
└── styles/                # Estilos globales
```

## 🛠️ Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- npm 9+ o yarn 1.22+
- Angular CLI 20+

### Instalación

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd movie-booking-frontend
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno**
   ```bash
   # src/environments/environment.ts
   export const environment = {
     production: false,
     apiBaseUrl: 'http://localhost:8080/api'  # URL de tu backend
   };
   ```

4. **Ejecutar en desarrollo**
   ```bash
   npm start
   ```

5. **Construir para producción**
   ```bash
   npm run build
   ```

## 🔧 Configuración del Backend

La aplicación espera un backend con los siguientes endpoints:

### Autenticación
- `POST /api/auth/login` - Inicio de sesión
- `POST /api/auth/register` - Registro de usuario

### Películas
- `GET /api/movies` - Listar películas con filtros
- `GET /api/movies/:id` - Obtener película por ID
- `POST /api/admin/movies` - Crear película (admin)
- `PUT /api/admin/movies/:id` - Actualizar película (admin)
- `DELETE /api/admin/movies/:id` - Eliminar película (admin)
- `PATCH /api/admin/movies/:id/enable` - Habilitar película (admin)
- `PATCH /api/admin/movies/:id/disable` - Deshabilitar película (admin)
- `POST /api/admin/movies/:id/poster` - Subir póster (admin)

### Compras
- `POST /api/purchases` - Crear compra
- `GET /api/user/purchases` - Obtener compras del usuario
- `PATCH /api/user/purchases/:id/cancel` - Cancelar compra
- `GET /api/admin/purchases` - Obtener todas las compras (admin)

### Usuarios
- `GET /api/admin/customers` - Listar usuarios (admin)
- `PATCH /api/admin/customers/:id/disable` - Deshabilitar usuario (admin)

## 🎨 Componentes Compartidos

### Spinner Component
```typescript
<app-spinner 
  [size]="50" 
  [color]="'primary'" 
  [message]="'Cargando...'" 
  [overlay]="false">
</app-spinner>
```

### Confirmation Modal
```typescript
const dialogRef = this.dialog.open(ConfirmationModalComponent, {
  data: {
    title: 'Confirmar Acción',
    message: '¿Estás seguro?',
    confirmText: 'Confirmar',
    type: 'warning'
  }
});
```

### Toast Notifications
```typescript
this.snackBar.open('Mensaje de éxito', 'Cerrar', {
  duration: 3000,
  panelClass: ['success-snackbar']
});
```

## 🔐 Seguridad

- **JWT Authentication**: Tokens seguros con expiración
- **Route Guards**: Protección de rutas por rol
- **HTTP Interceptors**: Inyección automática de tokens
- **Validación de Formularios**: Validación tanto en frontend como backend
- **Sanitización de Datos**: Prevención de XSS y inyección

## 📱 Diseño Responsivo

- **Mobile-First**: Diseño optimizado para dispositivos móviles
- **Breakpoints**: Adaptación automática a diferentes tamaños de pantalla
- **Touch-Friendly**: Interacciones optimizadas para pantallas táctiles
- **Progressive Enhancement**: Funcionalidad mejorada en dispositivos más capaces

## 🚀 Optimizaciones de Rendimiento

- **Lazy Loading**: Carga diferida de módulos y componentes
- **OnPush Change Detection**: Estrategia de detección de cambios optimizada
- **Signals**: Estado reactivo eficiente
- **Tree Shaking**: Eliminación de código no utilizado
- **Bundle Splitting**: División inteligente de bundles

## 🧪 Testing

```bash
# Ejecutar tests unitarios
npm test

# Ejecutar tests con coverage
npm run test:coverage

# Ejecutar tests e2e
npm run e2e
```

## 📊 Scripts Disponibles

```bash
npm start          # Servidor de desarrollo
npm run build      # Construcción para producción
npm run watch      # Construcción en modo watch
npm test           # Ejecutar tests
npm run lint       # Linting del código
npm run format     # Formateo automático
```

## 🌟 Características Destacadas

### 1. **Arquitectura Moderna**
- Componentes standalone de Angular 20
- Signals para estado reactivo
- Lazy loading para mejor rendimiento

### 2. **Experiencia de Usuario**
- Diseño intuitivo y atractivo
- Feedback visual inmediato
- Navegación fluida entre secciones

### 3. **Escalabilidad**
- Estructura modular y mantenible
- Servicios reutilizables
- Componentes compartidos

### 4. **Accesibilidad**
- Navegación por teclado
- Etiquetas ARIA apropiadas
- Contraste de colores optimizado

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 📞 Soporte

Para soporte técnico o preguntas:
- Crear un issue en GitHub
- Contactar al equipo de desarrollo
- Revisar la documentación de la API

## 🔮 Roadmap

### Próximas Funcionalidades
- [ ] Sistema de reseñas y calificaciones
- [ ] Notificaciones push en tiempo real
- [ ] Integración con sistemas de pago reales
- [ ] App móvil nativa
- [ ] Analytics avanzados para administradores
- [ ] Sistema de fidelización y descuentos

### Mejoras Técnicas
- [ ] PWA (Progressive Web App)
- [ ] Service Workers para offline
- [ ] Testing e2e con Playwright
- [ ] CI/CD automatizado
- [ ] Monitoreo de performance

---

**Desarrollado con ❤️ usando Angular 20 y las mejores prácticas de desarrollo web moderno.**
