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

## Empaquetado para la tienda

```bash
pnpm build
pnpm package:store
```

Genera `release/event-inspector-<versión>.zip` con el `manifest.json` en la raíz
y solo lo que la extensión necesita en runtime. El ZIP es determinista: se
genera con un escritor ZIP propio, sin dependencias añadidas.

## Publicar la política de privacidad

La política se publica sola desde el repositorio, con GitHub Pages:

- El texto vive en `store/privacy-policy.md` (única fuente).
- El workflow `.github/workflows/pages.yml` lo convierte en HTML y lo despliega
  en <https://ricardod4w.github.io/event-inspector/privacy-policy.html>.
- Para regenerarla en local: `node scripts/store/build-privacy-page.mjs --out site`.

Esa URL es la que va en la sección 1 de `listing.md`.

## Antes de publicar

Checklist completo en `listing.md`, sección 7. En resumen: build en verde,
tests en verde, versión del `manifest.json` igual a la del panel, icono de
128 px subido, capturas subidas y el ZIP subido es la extensión compilada, no
el repositorio.
