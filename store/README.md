# Material de publicación — Chrome Web Store

Contenido listo para pegar en el panel de publicación de la Chrome Web Store.

| Fichero | Para qué sirve |
| --- | --- |
| `listing.md` | Los campos del panel de publicación: descripción corta y larga, justificación de permisos, declaración de uso de datos, checklist previo |
| `privacy-policy.md` | Texto de la política de privacidad, listo para publicar |
| `screenshots/` | Capturas del panel real, generadas con `pnpm store:screenshots` |

## Idioma

`listing.md` y `privacy-policy.md` están en inglés a propósito: son artefactos
públicos para una tienda internacional. Este README y el resto de la
documentación del repositorio siguen en español.

## Capturas

```bash
pnpm store:screenshots
```

El script exige `dist/` compilado (`pnpm build`) y un Chromium de Playwright
instalado. Captura el panel real montado sobre la página de demo, en los
tamaños que exige la tienda (1280 × 800).

## Publicar la política de privacidad

La tienda pide una URL pública. Opciones, de menor esfuerzo a mayor:

1. Publicar el fichero como **gist** y usar la URL del gist.
2. Publicar el repositorio con **GitHub Pages** y usar
   `https://<usuario>.github.io/event-inspector/store/privacy-policy.html`.
3. Usar la URL del repositorio si se publica el fichero en la rama por defecto.

En cuanto haya URL, pegarla en la sección 1 de `listing.md`.

## Antes de publicar

Checklist completo en `listing.md`, sección 7. En resumen: build en verde,
tests en verde, versión del `manifest.json` igual a la del panel, icono de
128 px subido, capturas subidas y el ZIP subido es la extensión compilada, no
el repositorio.
