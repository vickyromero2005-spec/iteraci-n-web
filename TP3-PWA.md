# TP3 — PWA: Salto de Obstáculos

Juego HTML5 transformado en **Progressive Web App** instalable y usable **offline**.

## Archivos PWA

| Archivo | Función |
|---------|---------|
| `manifest.json` | Manifiesto con 20+ propiedades (requeridas, recomendadas y opcionales) |
| `service-worker.js` | Cache, precarga y estrategia offline |
| `index.html` | Entrada principal con enlaces al manifest e iconos |
| `pwa.js` | Registro del SW, botón instalar, estado online/offline |
| `offline.html` | Página de respaldo sin conexión |
| `icons/` | Iconos PNG 72–512 px (incl. maskable) |
| `screenshots/` | Capturas wide/narrow para tiendas PWA |

## Propiedades del manifest.json (20+)

1. `id` — identificador único de la app  
2. `name` — nombre completo  
3. `short_name` — nombre corto en launcher  
4. `description` — descripción  
5. `lang` — idioma (`es`)  
6. `dir` — dirección del texto (`ltr`)  
7. `start_url` — URL de inicio  
8. `scope` — ámbito de la PWA  
9. `display` — modo de visualización (`standalone`)  
10. `display_override` — modos alternativos  
11. `orientation` — orientación permitida  
12. `background_color` — splash screen  
13. `theme_color` — barra del sistema  
14. `categories` — categorías de la app  
15. `prefer_related_applications` — preferir apps nativas  
16. `related_applications` — apps relacionadas  
17. `launch_handler` — comportamiento al abrir  
18. `handle_links` — manejo de enlaces  
19. `icons` — iconos múltiples tamaños y `purpose`  
20. `shortcuts` — accesos directos en el launcher  
21. `screenshots` — capturas wide/narrow  

## Cómo probar en local

```bash
node server.js
```

Abrir **http://localhost:8080** (no abrir el HTML como `file://`).

## Verificación — DevTools del navegador

1. F12 → pestaña **Application** (Chrome/Edge)  
2. **Manifest**: debe listar nombre, iconos, colores, display  
3. **Service Workers**: estado *activated*, scope `/`  
4. **Cache Storage**: caché `salto-obstaculos-v1` con assets  
5. Network → marcar **Offline** → recargar → el juego sigue funcionando  

## Verificación — PWA Builder

1. Publicar el proyecto en **HTTPS** (GitHub Pages, Netlify, Vercel, etc.)  
2. Ir a [https://www.pwabuilder.com/](https://www.pwabuilder.com/)  
3. Pegar la URL pública (ej. `https://usuario.github.io/juego-sistemas/`)  
4. Revisar:
   - **Manifest** — sin errores críticos  
   - **Service Worker** — detectado y válido  
   - **Installable** — criterios de instalación cumplidos  
5. Usar **Package For Stores** o **Test your PWA** si lo pide la consigna  

> PWA Builder **no valida** URLs `file://` ni HTTP sin certificado en producción. Usa HTTPS desplegado.

## Instalación en dispositivo

### PC (Chrome / Edge)

1. Abrir la URL HTTPS del juego  
2. Icono **Instalar** en la barra de direcciones, o botón **Instalar app** en la página  
3. La app aparece en el menú Inicio / escritorio  

### Android

1. Chrome → menú ⋮ → **Instalar aplicación** / **Añadir a pantalla de inicio**  

### iOS (Safari)

1. Compartir → **Añadir a pantalla de inicio**  
2. (Safari tiene soporte PWA limitado; manifest y SW se validan parcialmente)  

## Entrega TP3 (checklist)

- [ ] Repositorio Git con todo el código  
- [ ] Enlace al juego online (HTTPS)  
- [ ] Video mostrando instalación en móvil y/o PC  
- [ ] Captura de PWA Builder con manifest validado  
- [ ] Captura de DevTools → Application → Manifest + Service Worker  

## Despliegue rápido (GitHub Pages)

1. Subir repo a GitHub  
2. Settings → Pages → Source: branch `main`, folder `/root`  
3. URL: `https://<usuario>.github.io/<repo>/`  
4. Asegurarse de que `start_url` y rutas en manifest usen rutas absolutas desde la raíz del sitio  
