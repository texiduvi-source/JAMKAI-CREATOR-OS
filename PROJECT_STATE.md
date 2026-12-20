# Estado del Proyecto: JAMKAI Creator OS

## 1. Stack y Librerías Instaladas
- **Frontend**: React 19.0.1, TypeScript 7, Vite 8.3.0, Tailwind CSS v4 (@tailwindcss/vite 4.3.3), Motion 12.23.24, Lucide React 0.546.0.
- **Backend / Runtime**: Node.js (tsx 4.21.0), Express 4.21.2 (middleware Vite en dev / dist estático en prod), dotenv 17.2.3.
- **IA SDK**: @google/genai 3.7.0 (modelos: gemini-3.1-flash-lite, gemini-4-hydrogen, gemini-3.8-flash-lite-tts).
- **Criptografía**: Web Crypto API nativa (crypto.subtle con AES-256-GCM y SHA-256).
- **Testing**: Node test runner nativo (node:test, node:assert/strict).

## 2. Árbol de Archivos y Función
- `server.ts`: API Express con endpoints de IA (/api/health, /api/ai/openmanus, /api/ai/studio, /api/ai/tts).
- `index.html` / `metadata.json`: Entrada HTML, fuentes tipográficas (DM Sans, Plus Jakarta Sans, JetBrains Mono) y metadatos AI Studio.
- `package.json` / `vite.config.ts` / `tsconfig.json`: Dependencias, scripts, configuración de Vite con alias `@` y reglas TypeScript.
- `src/main.tsx`: Punto de entrada del frontend y montaje de React 19 en el DOM.
- `src/App.tsx`: Orquestador principal, estado global, navegación de vistas, reactividad y persistencia cifrada.
- `src/index.css`: Directiva @theme de Tailwind v4, tokens CSS (--jk-*) para 3 temas (classic/pastel/midnight) y modo oscuro.
- `src/types.ts`: Tipos unificados (BrainMemory, OpenManusRun, AppSettings, CreditState, StudioId, etc.).
- `src/data/catalog.ts`: Catálogo de 15 agentes, 6 memorias base, matriz anti-simulación y planes de suscripción.
- `src/i18n/translations.ts`: Diccionario de internacionalización trilinagüe (español, inglés, chino simplificado).
- `src/utils/crypto.ts`: Cifrado/descifrado AES-256-GCM cliente, almacenamiento de clave JWK, fingerprint SHA-256 y test de verificación.
- `src/utils/engine.ts`: Inferencia dual, enrutador de modelos (Local > Economy > Premium), búsqueda semántica y cálculo de TCO.
- `src/utils/engine.test.ts`: Pruebas unitarias de complejidad de tareas, router de modelos, scoring v2.1 y costes de créditos.
- `src/components/HomeView.tsx`: Vista principal con input rápido, métricas de créditos, huella de seguridad y lanzadores de estudios.
- `src/components/OpenManusView.tsx`: Orquestación multiagente en 5 fases (Análisis, Plan, Ejecución, Validación, Memorización) con Gemini.
- `src/components/BrainView.tsx`: Bóveda de memoria en 4 capas (usuario, proyecto, app, global) con búsqueda semántica y enlaces.
- `src/components/StudiosView.tsx`: 10 estudios de creación (Content, News, Social, YouTube, Voice TTS, Image SVG, Video, Repurpose, Trends, Conflicts).
- `src/components/ArchitectureView.tsx`: Especificaciones del sistema, matriz anti-simulación, simulador de router y calculadora TCO.
- `src/components/DevPanelModal.tsx`: Panel de diagnóstico desarrollador (logs del sistema, inspección de almacenamiento cifrado, backups JSON).
- `src/components/ModernHeaderBanner.tsx`: Cabecera rectangular moderna con 3 temas predefinidos (Aura Pastel, Cyber Indigo, Sunset Amber) y subida de imagen de dispositivo.
- `src/components/PWAInstallButton.tsx`: Botón de instalación PWA funcional para Android/Desktop, guía iOS Safari y modal de URL GitHub (portal a `document.body` con subpath completo).
- `src/components/MonetizationModal.tsx`: Panel de monetización Gumroad / Lemon Squeezy, validador de claves de producto y garantía de cumplimiento Google/terceros.
- `src/components/common/PastelIllustrations.tsx`: Ilustraciones y logotipo vectorial profesional en tonos pastel offline (AppLogo, HomeHeroArt, StudiosArt, BrainVaultArt, MonetizationArt).
- `src/utils/usePWAInstall.ts`: Hook reactivo para captura del evento `beforeinstallprompt`, detección standalone e iOS.
- `src/utils/license.ts` / `src/utils/license.test.ts`: Motor de licenciamiento comercial, verificación de firmas, generación de certificados y pruebas unitarias.
- `public/manifest.json` / `public/sw.js`: Manifiesto PWA y Service Worker offline con rutas relativas (`./`) compatibles con GitHub Pages.
- `public/icon.svg` / `public/icon-maskable.svg` / `public/pwa-*.png` / `public/apple-touch-icon.png`: Iconos vectoriales y PNG adaptables para Android y escritorio.
- `.github/workflows/deploy.yml`: Workflow de GitHub Actions para type-check, build (`base: './'`) y despliegue automático en GitHub Pages.

## 3. Esquema de Almacenamiento Local (localStorage)
*Nota: IndexedDB no está en uso; todo el almacenamiento persistente del cliente se gestiona en localStorage con envelopes cifrados.*
- `jamkai_aes256_master_jwk_v1`: `JsonWebKey` — Clave simétrica maestra exportada para la Web Crypto API.
- `jamkai_brain_vault_enc_v1`: `EncryptedEnvelope` — Bóveda cifrada AES-256-GCM que contiene el array de `BrainMemory[]`.
- `jamkai_settings_v1`: `AppSettings` — Preferencias de idioma, tema visual, modo oscuro, inferencia y flags de extensión.
- `jamkai_credits_v1`: `CreditState` — Balance de créditos, gasto total, ahorro acumulado por el Brain y ratio local.
- `jamkai_runs_v1`: `OpenManusRun[]` — Historial de las últimas 20 ejecuciones multiagente con fases, auditoría y consenso.
- `jamkai_saved_content_v1`: `SavedContentItem[]` — Colección de los últimos 40 contenidos generados y guardados en los estudios.
- `jamkai_dev_users_v1`: `DevUser[]` — Lista de usuarios simulados y roles para pruebas del panel de desarrollo.
- `jamkai_dev_plans_v1`: `DevSubscriptionPlan[]` — Catálogo de planes de suscripción para simulaciones de negocio.
- `jamkai_license_v1`: `LicenseState` — Nivel de licencia comercial (Free Local / Creator Pro / Enterprise), clave y titular.
- `jamkai_header_banner_v1`: `string` — Imagen de fondo personalizada en base64 para la cabecera rectangular moderna.
- `jamkai_header_preset_v1`: `string` — Tema activo de la cabecera (pastel-aura, cyber-indigo, sunset-amber).

## 4. Reglas de Diseño y Arquitectura Actuales
- **Local-First & Anti-Simulación**: Datos prioritariamente locales y cifrados en cliente; prohibido simular resultados falsos (estados estrictos: verified, pending, unimplemented).
- **Inferencia Dual Adaptativa**: Alternancia entre modo Rápido (gemini-3.1-flash-lite) y Potente (gemini-4-hydrogen). Las consultas sencillas en modo potente se auto-degradan a rápido para ahorrar créditos y latencia.
- **Seguridad Zero-Trust**: Bóveda protegida con AES-256-GCM (IV aleatorio de 96 bits) e integridad verificable por huella digital SHA-256.
- **PWA & Cumplimiento Normativo**: Manifiesto web, iconos adaptables Android, Service Worker offline, conformidad con directrices de Google Play y monetización transparente vía Gumroad.
- **Diseño Semántico por Tokens**: Tailwind CSS v4 con variables CSS (--jk-canvas, --jk-surface, --jk-accent, etc.), cabecera rectangular moderna configurable, ilustraciones pastel offline y animaciones suaves con Motion.
