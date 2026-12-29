# NexiEnvios Internacionales

**Tu mundo, más cerca.** Sitio web para solicitar cotizaciones de envíos internacionales por WhatsApp y consultar guías de DHL, FedEx y UPS.

![Portada de NexiEnvios con accesos a cotización y rastreo](recursos/imagenes/portada-nexi.jpg)

## Cómo funciona

- **Cotización.** Elige dos países distintos, indica el contenido, el peso y las medidas del paquete. El formulario prepara un mensaje de WhatsApp para que puedas revisarlo antes de enviarlo. El equipo comercial confirma la cobertura y el precio de cada ruta.
- **Rastreo.** Selecciona la transportadora e introduce el número de guía. Puedes abrir el portal oficial o pedir ayuda por WhatsApp.
- **Accesibilidad.** La portada permite pausar las animaciones. El sitio también respeta la preferencia de movimiento reducido del dispositivo.

## Ejecutar en local

Las 31 páginas usan HTML, CSS y JavaScript sin dependencias de compilación. Puedes abrir [index.html](index.html) en el navegador. Para probar las cookies entre páginas, ejecuta este comando desde la raíz del proyecto con Python 3 instalado.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Abre [localhost en el puerto 8000](http://127.0.0.1:8000/) y pulsa `Ctrl+C` en la terminal para detener el servidor.

## Dónde hacer cambios

| Para modificar | Archivo o carpeta |
| --- | --- |
| Portada y accesos principales | [index.html](index.html) |
| Solicitud de cotización y rastreo | [Cotizador](secciones/cotizar.html), [rastreo](secciones/rastreo.html) y [envios.js](recursos/scripts/envios.js) |
| Servicios, destinos y zonas de origen | [secciones](secciones/) |
| Colores, tipografía y diseño adaptable | [nexi.css](recursos/estilos/nexi.css) |
| Animaciones e interacción con el cursor | [movimiento.js](recursos/scripts/movimiento.js) y [movimiento.css](recursos/estilos/movimiento.css) |
| Instagram, Facebook, LinkedIn y TikTok | [redes.js](recursos/scripts/redes.js) |
| Aviso de cookies y controles de privacidad | [preferencias.js](recursos/scripts/preferencias.js) y [preferencias.css](recursos/estilos/preferencias.css) |

Para activar una red social, añade su URL completa con `https://` en `redes.js`. Los botones de WhatsApp permiten elegir entre dos líneas antes de abrir el chat. Si cambias un número, actualiza tanto `envios.js` como los enlaces `wa.me` y `tel:` de las páginas HTML.

## Privacidad

El botón **Cookies** del pie de página permite cambiar o borrar la elección. El sitio recuerda la respuesta durante 180 días. Si aceptas y pausas las animaciones, recuerda la pausa durante la sesión. Al abrir archivos directamente, utiliza el almacenamiento local del navegador.

Los formularios funcionan en el navegador. Al continuar en WhatsApp, los datos introducidos forman parte del enlace que abre el mensaje. Al consultar el rastreo oficial, la transportadora recibe el número de guía. Usa datos ficticios durante las pruebas.

## Antes de publicar

- Completar y revisar la [política de tratamiento de datos](secciones/informacion-legal/politica-de-tratamiento-de-datos.html) y los [términos y condiciones](secciones/informacion-legal/terminos-y-condiciones.html).
- Confirmar las rutas disponibles, los datos de contacto y los perfiles sociales.
- Revisar la etiqueta `noindex,nofollow` de las páginas si se desea aparecer en buscadores.
