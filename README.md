# NeuroFit - Entrenamiento Cognitivo

Una aplicación web completa de entrenamiento cognitivo diseñada para mejorar funciones neurológicas clave a través de ejercicios interactivos.

![NeuroFit](https://img.shields.io/badge/NeuroFit-v1.0.0-purple)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-cyan)

## Características

### Ejercicios Cognitivos Virtuales
- **Memoria** - Juego de encontrar pares de cartas
- **Atención** - Test de Stroop para control inhibitorio
- **Velocidad** - Test de tiempo de reacción
- **Cálculo** - Operaciones matemáticas mentales
- **Visual** - Reconocimiento de patrones y diferencias

### Ejercicios de Movimiento
- **Movimiento de Manos** - Coordinación y destreza manual
- **Rotaciones** - Movilidad articular
- **Estiramientos** - Elongación muscular
- **Caminata** - Marcha y equilibrio

### Juegos Especiales
- **Secuencia de Colores** - Tarjetas con movimientos asignados
- **Secuencia de Movimientos** - Para atletas de artes marciales y deportes de combate

## Tecnologías

- **Framework**: Next.js 16 con App Router
- **Lenguaje**: TypeScript 5
- **Estilos**: Tailwind CSS 4 + shadcn/ui
- **Audio**: Web Audio API para sonidos programáticos
- **Estado**: React Hooks + localStorage

## Inicio Rápido

```bash
# Clonar el repositorio
git clone https://github.com/TU_USUARIO/neurofit.git
cd neurofit

# Instalar dependencias
npm install
# o
bun install

# Ejecutar en desarrollo
npm run dev
# o
bun run dev

# Abrir http://localhost:3000
```

## Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run start` - Servidor de producción
- `npm run lint` - Verificar código

## Despliegue en Vercel

1. Fork este repositorio
2. Ve a [Vercel](https://vercel.com)
3. Importa tu repositorio
4. ¡Despliega!

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

## Estructura del Proyecto

```
neurofit/
├── src/
│   ├── app/
│   │   ├── page.tsx          # Página principal
│   │   ├── layout.tsx        # Layout raíz
│   │   └── globals.css       # Estilos globales
│   ├── components/
│   │   ├── games/            # Componentes de juegos
│   │   └── ui/               # Componentes UI (shadcn)
│   └── lib/
│       ├── safe-storage.ts   # localStorage seguro
│       ├── soundUtils.ts     # Utilidades de audio
│       └── utils.ts          # Utilidades generales
├── public/                   # Archivos estáticos
└── prisma/                   # Esquema de base de datos
```

## Beneficios de los Ejercicios

| Ejercicio | Beneficios |
|-----------|------------|
| Memoria | Memoria a corto plazo, Reconocimiento visual, Concentración |
| Atención | Control inhibitorio, Flexibilidad cognitiva, Atención selectiva |
| Velocidad | Tiempo de reacción, Procesamiento motor, Alerta |
| Cálculo | Cálculo mental, Razonamiento lógico, Memoria de trabajo |
| Visual | Percepción visual, Reconocimiento de patrones, Atención al detalle |

## Licencia

MIT License - Siéntete libre de usar este proyecto para tus propios fines.

## Contribuir

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request si tienes sugerencias o mejoras.

---

Desarrollado con ❤️ para el entrenamiento cognitivo
