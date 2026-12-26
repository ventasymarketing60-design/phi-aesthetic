# PHI Aesthetic — Rediseño web

Propuesta de rediseño visual para **PHI Aesthetic** (clínica de medicina estética en Chamberí, Madrid).

Sitio estático sin dependencias de build: HTML5, CSS y JavaScript vanilla.

## Estructura

- `index.html` — portada (hero, filosofía «Ética y Estética», tratamientos, clínica, equipo, consulta gratuita, contacto)
- `tratamientos.html` — detalle de tratamientos
- `aviso-legal.html`, `privacidad.html` — páginas legales base
- `assets/styles.css`, `assets/main.js`, `assets/favicon.svg`
- `assets/img/` — fotografías optimizadas y alojadas localmente

## Notas

- Las imágenes proceden del sitio original de la clínica o son **provisionales** (marcadas con el prefijo `provisional-` en `assets/img/`), sustituibles por fotografía propia.
- Los textos legales son bases informativas y deben ser revisados/validados por el titular antes de su publicación definitiva.
- Este proyecto es una propuesta de rediseño; no modifica ni publica contenido en el sitio original `phiaesthetic.es`.

## Vista previa local

Abre `index.html` directamente en el navegador o sirve la carpeta con:

```bash
python -m http.server 8000
```
