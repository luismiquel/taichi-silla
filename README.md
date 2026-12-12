# Tai Chi en Silla: Plan Personal + Guía

Aplicación web progresiva (PWA) gratuita, accesible y 100 % privada diseñada para practicar **Tai Chi y Qi Gong sentado** en casa con calma, claridad visual y cero costes de servidor.

---

## Características principales

### Catálogo completo de 200 ejercicios en 8 categorías
Cada ejercicio incluye 3 pasos claros en español, pauta de respiración, beneficio principal, nivel de movilidad e ilustración vectorial propia:

1. **Respiración y Energía Interna** (25 ejercicios)
2. **Cuello y Hombros** (25 ejercicios)
3. **Brazos, Muñecas y Manos** (25 ejercicios)
4. **Espalda y Postura** (25 ejercicios)
5. **Core, Abdomen y Cintura** (25 ejercicios)
6. **Cadera y Piernas** (25 ejercicios)
7. **Pies, Tobillos y Circulación** (25 ejercicios)
8. **Cardio Suave y Metabolismo** (25 ejercicios)

### Plan Personal y Retos Guiados de 7 y 21 Días
- **Cuestionario rápido (3 pasos):** Adapta la rutina a tu movilidad (*Suave*, *Intermedia*, *Activa*), tu objetivo (*Aliviar rigidez*, *Equilibrio y fuerza*, *Relajación y calma*, *Activar el metabolismo*), tus zonas preferidas y la duración deseada (5, 10 o 15 minutos).
- **Programas progresivos de 7 y 21 días:** Sesiones diarias estructuradas que registran tu avance automáticamente y desbloquean un **Diploma de Finalización** personalizable con tu nombre, descargable en PNG o listo para imprimir.
- **Rutina imprimible:** Hoja de estilo optimizada (`@media print`) para imprimir tu rutina con letra grande y pasos visibles.

### Reproductor de Sesión Guiada
- **Voz guiada en español** (Web Speech API nativa) con lectura de pasos, pauta de respiración y aviso de cambio 5 segundos antes del siguiente movimiento.
- **Sonido Ambiental Zen sin archivos MP3** (Web Audio API): Cuenco Tibetano armónico al cambiar de ejercicio y fondo relajante opcional (*Armonía Zen* o *Lluvia suave*).
- **Marcapasos visual de respiración:** Ritmo continuo de 4 segundos inhalando y 4 segundos exhalando.
- **Pantalla siempre activa:** Uso automático de la *Screen Wake Lock API* durante la sesión.
- **Compartir logros con un toque:** Comparte tu racha o tu diploma mediante *Web Share API* o copia un mensaje listo para WhatsApp.

### Biblioteca, Favoritos y Guía Esencial
- Búsqueda instantánea por nombre o beneficio, filtro por categoría y objetivo, y carga progresiva fluida.
- **Favoritos locales:** Guarda tus ejercicios preferidos y lánzalos en una secuencia continua con **«Practicar mis favoritos»**.
- **Guía Esencial:** Recomendaciones de postura segura en silla, respiración y señales de escucha corporal.

### Accesibilidad, Privacidad y PWA
- **Tamaño de texto escalable:** Selector visible en la cabecera (`A`, `A+`, `A++`).
- **3 temas visuales guardados localmente:** *Claro Cálido* (crema y verde salvia), *Nocturno* (`#111827`) y *Alto Contraste* (`#000000` con bordes blancos y acentos de máxima legibilidad).
- **100 % local sin cuentas ni servidores:** Todo el progreso se guarda en `localStorage`, con **Exportar / Restaurar copia de seguridad (`mi-progreso-taichi.json`)** para cambiar de dispositivo sin perder datos.
- **Instalable como PWA:** Manifiesto web en español, iconos optimizados y *Service Worker* para abrirse a pantalla completa en móvil o escritorio.

---

## Tecnologías utilizadas

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS v4**
- **Lucide React** (iconografía accesible)
- **APIs nativas del navegador:** Web Speech API, Web Audio API, Screen Wake Lock API, Web Share API, HTML5 Canvas, Service Worker y `localStorage`.

---

## Instalación y ejecución local

Requisitos previos: **Node.js 18+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Compilar para producción
npm run build

# 4. Previsualizar compilación de producción
npm run preview
```

---

## Despliegue en Vercel y Netlify

El proyecto incluye configuración SPA lista para producción sin pasos adicionales:

- **Vercel:** `vercel.json` configurado con rewrites hacia `/index.html`.
  - Comando de build: `npm run build`
  - Directorio de salida: `dist`
- **Netlify:** `public/_redirects` configurado con `/* /index.html 200`.
  - Comando de build: `npm run build`
  - Directorio de publicación: `dist`

---

## Estructura del proyecto

```text
├── public/
│   ├── _redirects                 # Regla SPA para Netlify
│   ├── manifest.json              # Manifiesto PWA en español
│   ├── sw.js                      # Service Worker ligero
│   ├── icon.svg                   # Icono vectorial principal
│   └── pwa-*.png                  # Iconos PWA y Apple Touch Icon
├── src/
│   ├── components/                # Vistas, reproductor, biblioteca, diploma y backup
│   ├── data/
│   │   ├── categories/            # 8 archivos modulares (25 ejercicios cada uno)
│   │   └── exercises.ts           # Catálogo unificado (200 ejercicios)
│   ├── hooks/                     # Hook de instalación PWA
│   ├── types/                     # Tipos TypeScript del dominio
│   └── utils/                     # Motor de rutinas, retos, voz, audio Zen, backup y compartir
├── index.html
├── vercel.json                    # Regla SPA para Vercel
└── package.json
```
