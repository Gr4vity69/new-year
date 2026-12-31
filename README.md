# Familia · Año Nuevo

Sitio nexo que redirecciona a tres proyectos independientes:

- `papa/` — carta para papá (con música sincronizada y fotos en 3D)
- `mama/` — carta para mamá (en escritura, tono distinto)
- `hermano/` — jueguito para tu hermano

## Cómo publicar

1. Subí este repo a GitHub.
2. Conectalo a Vercel (importa el repo).
3. Vercel sirve `index.html` como inicio y las carpetas como rutas separadas.

## Música
- `papa/audio/tema1.mp3` (suena en bucle)
- `mama/audio/mama.mp3` (suena en bucle)

Si falta el archivo, la carta funciona igual, sin música.

## Fotos
Van en `papa/img/` y `mama/img/`, con los nombres que figuran en `ESCENAS` de cada `index.html`.

## Probar en la compu
`python3 -m http.server 8000` dentro de esta carpeta y abrir `http://localhost:8000/papa/?probar`.
Sin `?probar`, la carta queda cerrada hasta las 00:00 del 1/1/2027 (hora de Argentina).

## Botón "ver demo"
En Vercel: Settings → Environment Variables → `DEMO_ACTIVA` = `1` para mostrarlo, `0` (o borrarla) para ocultarlo.
Después de cambiarla hay que hacer **Redeploy** (Deployments → ⋯ → Redeploy).
