# MyApp - Proyecto Next.js FullStack

Una aplicación web moderna y estructurada construida con Next.js, TypeScript y CSS modular.

## 🚀 Características

- **Navbar Responsive** - Navegación con cambio de tema dinámico
- **Tema Oscuro/Claro** - Toggle de tema con persistencia en localStorage
- **Componentes Reutilizables** - Button, Card y Layout bien organizados
- **CSS Modular** - Estilos organizados por secciones (header.css, footer.css, globals.css)
- **TypeScript** - Código tipado para mayor seguridad
- **Estructura Escalable** - Organización clara de carpetas y componentes
- **Responsive Design** - Funciona perfectamente en móvil y desktop

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── layout.tsx              # Layout raíz con ThemeProvider
│   ├── page.tsx                # Página de inicio
│   ├── productos/
│   │   └── page.tsx            # Página de productos
│   ├── acerca-de/
│   │   └── page.tsx            # Página acerca de
│   ├── blog/
│   │   └── page.tsx            # Página del blog
│   └── login/
│       └── page.tsx            # Página de login
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx          # Componente navegación
│   │   ├── Footer.tsx          # Componente footer
│   │   └── Layout.tsx          # Componente layout principal
│   └── common/
│       ├── Button.tsx          # Componente botón reutilizable
│       └── Card.tsx            # Componente tarjeta reutilizable
├── context/
│   └── ThemeContext.tsx        # Contexto para manejo del tema
├── styles/
│   ├── globals.css             # Estilos globales y variables CSS
│   ├── header.css              # Estilos del navbar
│   └── footer.css              # Estilos del footer
└── utils/
    └── (utilidades y helpers)
```

## 🎨 Paleta de Colores

### Tema Claro
- Primario: #3b82f6 (Azul)
- Fondo: #ffffff (Blanco)
- Texto: #1f2937 (Gris oscuro)

### Tema Oscuro
- Primario: #60a5fa (Azul claro)
- Fondo: #1f2937 (Gris oscuro)
- Texto: #f3f4f6 (Blanco grisáceo)

## 📱 Páginas Disponibles

1. **Inicio** (`/`) - Página de bienvenida con características
2. **Productos** (`/productos`) - Catálogo de productos con planes
3. **Acerca de** (`/acerca-de`) - Información sobre la empresa
4. **Blog** (`/blog`) - Artículos y tutoriales
5. **Login** (`/login`) - Página de autenticación

## 🛠️ Componentes Reutilizables

### Button
```tsx
<Button variant="primary" onClick={handleClick}>
  Click aquí
</Button>
```

**Variantes**: `primary`, `secondary`, `outline`

### Card
```tsx
<Card title="Título" description="Descripción">
  {children}
</Card>
```

## 🎭 Cambio de Tema

El cambio de tema se maneja a través del `ThemeContext` que:
- Detecta la preferencia del sistema
- Guarda la preferencia en localStorage
- Aplica la clase `dark` al elemento HTML
- Usa variables CSS para fácil personalización

```tsx
const { isDarkMode, toggleTheme } = useTheme();
```

## 🚀 Instalación y Ejecución

### Requisitos
- Node.js 18+
- npm o yarn

### Pasos

1. **Instalar dependencias**
```bash
npm install
```

2. **Ejecutar en desarrollo**
```bash
npm run dev
```

3. **Acceder a la aplicación**
```
http://localhost:3000
```

4. **Compilar para producción**
```bash
npm run build
npm start
```

## 📚 Variables CSS Disponibles

```css
:root {
  --color-primary: #3b82f6;
  --color-bg-primary: #ffffff;
  --color-text-primary: #1f2937;
  --color-border: #e5e7eb;
  --spacing-md: 1rem;
  --radius-md: 8px;
}
```

Todas las variables se actualizan automáticamente en modo oscuro.

## 🔧 Tecnologías Utilizadas

- **Next.js 14** - Framework React
- **TypeScript** - Lenguaje tipado
- **CSS Vanilla** - Sin dependencias de CSS-in-JS
- **React Context API** - Manejo de estado global
- **ESLint** - Linting de código

## 📝 Mejoras Futuras

- [ ] Autenticación con NextAuth.js
- [ ] Base de datos (Prisma + PostgreSQL)
- [ ] API REST con endpoints
- [ ] Sistema de caché
- [ ] Animaciones y transiciones
- [ ] Internacionalización (i18n)
- [ ] Testing (Jest + React Testing Library)

## 📄 Licencia

Este proyecto está bajo la licencia MIT.

## ✉️ Contacto

Para más información, contacta a: info@myapp.com

---

**¡Disfrutalo y no olvides dejar una ⭐!**

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
