# Iconos

Icono de la extensión. El maestro es vectorial (`icon.svg`) y los PNG que Chrome
consume se generan desde él, porque Chrome no acepta SVG en el manifest.

| Fichero | Uso |
|---|---|
| `icon.svg` | Maestro vectorial (128×128). Fuente de verdad del diseño |
| `icon16.png` | Barra de herramientas de Chrome en ventanas pequeñas |
| `icon32.png` | Barra de herramientas de Chrome |
| `icon48.png` | Página de detalles de la extensión |
| `icon128.png` | Listado de la Chrome Web Store |

## Regenerar

```bash
pnpm icons
```

El script `scripts/generate-icons.mjs` renderiza el SVG en Chromium (Playwright)
y exporta cada tamaño. Por debajo de 48 px se eliminan el anillo y el punto de
captura, y el rayo se agranda, porque a esos tamaños esos detalles no se leen.

## Diseño

- Paleta Nord, la misma que el panel (`src/presentation/ui/theme.ts`): fondo
  `#2E3440` → `#1D2430`, acentos `#88C0D0` → `#81A1C1` y `#D08770` (el color de
  resaltado del objetivo).
- El rayo es la marca del producto (`⚡ Event Inspector`); el arco sugiere la
  Inspección y el punto naranja, el elemento capturado.
