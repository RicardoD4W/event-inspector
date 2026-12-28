# Material de publicación — Chrome Web Store

**Todo lo que hay que subir al panel de publicación está en esta carpeta.**
No hace falta buscar nada en el repositorio: cada campo del panel tiene su
fichero aquí.

## Qué va en cada campo del panel

| Campo del panel | Fichero | Notas |
| --- | --- | --- |
| Store icon (128 × 128) | `icon-128.png` | PNG exportado de `icons/icon128.webp`: la tienda exige PNG |
| Screenshots (obligatorio) | `screenshots/01-event-list.png`, `screenshots/02-event-detail.png`, `screenshots/03-settings.png` | 1280 × 800, PNG de 24 bits sin alfa |
| Small promo tile (440 × 280) | `promo/small-promo-tile.png` | Opcional, pero mejora la ficha |
| Marquee promo title (1400 × 560) | `promo/marquee-promo-title.png` | Opcional, pero mejora la ficha |
| Global promo video | `video/event-inspector-demo.mp4` | El panel solo acepta una URL de YouTube: sube el vídeo y pega esa URL |
| Paquete de la extensión (ZIP) | `package/event-inspector-<versión>.zip` | Se genera con `pnpm package:store`; está en `.gitignore` |
| Descripción, justificaciones, declaración de datos | `listing.md` | Textos listos para pegar, campo por campo |
| Política de privacidad | `privacy-policy.md` | Se publica sola con GitHub Pages; la URL va en la sección 1 de `listing.md` |

La URL de la política de privacidad, ya publicada:
<https://ricardod4w.github.io/event-inspector/privacy-policy.html>

## Regenerar los artefactos

```bash
pnpm build               # compila dist/, requisito de las capturas y del vídeo
pnpm store:screenshots   # store/screenshots/*.png
pnpm store:promo        # store/promo/*.png
pnpm demo:video          # store/video/event-inspector-demo.mp4 (necesita ffmpeg)
pnpm demo:gif            # store/video/event-inspector-demo.gif (el README usa GIF)
pnpm package:store       # store/package/event-inspector-<versión>.zip
```

Las capturas se generan con `store/capture.html`, que monta el bundle real
(`dist/content-script.js`) sobre una página de demo; no se editan a mano. Las
imágenes promocionales se generan a partir del icono y los colores del panel.

El README muestra el demo como GIF animado porque GitHub elimina el tag
`<video>` del markdown; el MP4 sigue siendo el original y el que se sube a
YouTube para el slot de vídeo de la tienda.

## Publicar la política de privacidad

- El texto vive en `privacy-policy.md` (única fuente).
- El workflow `.github/workflows/pages.yml` lo convierte en HTML y lo despliega
  en <https://ricardod4w.github.io/event-inspector/privacy-policy.html>.
- Para regenerarla en local: `node scripts/store/build-privacy-page.mjs --out site`.

## Idioma

`listing.md` y `privacy-policy.md` están en inglés a propósito: son artefactos
públicos para una tienda internacional. Este README y el resto de la
documentación del repositorio siguen en español.

## Antes de publicar

Checklist completo en `listing.md`, sección 7. En resumen: build en verde,
tests en verde, versión del `manifest.json` igual a la del panel, icono de
128 px subido, capturas subidas y el ZIP subido es la extensión compilada, no
el repositorio.
