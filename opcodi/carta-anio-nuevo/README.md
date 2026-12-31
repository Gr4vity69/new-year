# Una carta que se puede sentir

Pieza audiovisual de motion graphics para una carta de fin de año dirigida a mis padres.
No es una web: es una escena en pantalla completa con cámara, luz, partículas y texto cinético.

## Decisiones artísticas

**Metáfora visual.** Una mesa junto a una ventana al terminar el año. No se inventan recuerdos ni anécdotas personales. Los objetos sobre la mesa (taza, anteojos, cuaderno, planta, lápiz) son símbolos domésticos, silenciosos. La luz recorre la noche: cálida al empezar, azul profundo en la mitad del recorrido, y de nuevo amanecer al final, acompañando el tono de la carta.

**Storyboard (5 escenas, ~30 segundos).**
1. **Enciende.** Oscuridad total; una lámpara de mesa se enciende y un haz de luz revela partículas de polvo danzando. La ventana muestra la noche.
2. **La mesa.** Los objetos se asientan sobre la mesa con un flotante suave. Aparece la primera frase de la carta.
3. **El año.** La luz vira de ámbar a azul nocturno. Empieza a nevar suavemente fuera de la ventana. Siguen las frases del cuerpo de la carta.
4. **Gracias.** La nieve alcanza su punto máximo y se retira mientras el amanecer comienza. Últimas frases de agradecimiento.
5. **Amanecer.** Luz cálida y suave llena la habitación. "Los quiero." queda suspendido antes de que todo se apague en un blanco roto.

**Motion.** Cámara con empuje lento, parallax sutil al mover el puntero, objetos con movimiento independiente, partículas que aportan profundidad sin distraer, cambios de ritmo (tranquilo → intensidad → pausa), y cada movimiento con una razón narrativa. No hay cuenta atrás.

**Texto.** Usado íntegro y literal, frase a frase, con sombreado para que la legibilidad no se sacrifique por los efectos. El texto está aislado en `js/app.js` (variable `LINES`) para que sea fácil de sustituir por la carta definitiva.

## Decisiones técnicas

- **Stack:** HTML5 + CSS3 + JavaScript vanilla. Canvas 2D para partículas (polvo y nieve). Web Audio muy tenue (drone cálido + una nota suave al aparecer cada frase), que arranca tras la primera interacción por política de autoplay del navegador.
- **Sin dependencias externas:** ninguna librería (React, Three.js, GSAP...), ninguna fuente externa, ninguna imagen, ninguna clave API, ningún servicio de pago. Todo es procedural. Tipografía del sistema.
- **Responsivo:** se adapta a computadoras y teléfonos; en móvil se reducen las partículas y los controles son más grandes y táctiles.
- **Controles:** discreto panel inferior derecho (pausa/continuar y reiniciar). Barra espaciadora pausa/continúa. Tecla R o Enter reinicia. Los controles se desvanecen tras el inicio para no romper la composición.
- **Archivos:**
  - `index.html` — escena y estructura.
  - `css/style.css` — dirección visual, composición 2.5D, tipografía, controles, inicio.
  - `js/app.js` — cronograma de escenas, partículas, luz, texto, audio y controles.
  - `README.md` — este documento.

## Cómo ejecutar

Abrí `index.html` directamente en el navegador, o serví la carpeta con cualquier servidor local estático (por ejemplo `python -m http.server` o `npx serve`) y entrá a `localhost`. No requiere instalación ni build.

## Limitaciones honestas (no resueltas)

- No hay narración de voz ni banda sonora externa; el audio es procedural y muy sutil por diseño (evitar dependencias externas y problemas de autoplay).
- El render de partículas es en CPU mediante Canvas 2D; en equipos muy antiguos o pantallas de alta densidad con muchas partículas puede haber leve consumo, mitigado reduciendo la cantidad en móvil.
- No es un archivo de video exportable; es una pieza web interactiva. Para convertirla a video sería necesario capturarla externamente.
- La tipografía depende de las fuentes del sistema del dispositivo.
- Los objetos de la mesa están dibujados en CSS, no son imágenes; tienen estilo artesanal intencional, no realismo fotográfico.
- Requiere JavaScript habilitado.

## Próximos pasos posibles

- Sustituir el texto de `LINES` en `js/app.js` por la carta definitiva.
- Añadir una opción de pantalla nativa (Fullscreen API) tras el inicio.
- Exportar a video mediante grabación de pantalla si se necesita un archivo de video cerrado.
