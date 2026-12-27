# Analytic Consulting — sitio web

Sitio estático (HTML, CSS y JS, sin dependencias) listo para GitHub Pages.

## Estructura

- `index.html` — página: inicio, cifras, nosotros, servicios, método, equipo y contacto.
- `styles.css` — estilos y tokens del sistema de diseño (colores, tipografía, espaciado).
- `config.js` — **datos de contacto** (correo, teléfono, dirección, horario, WhatsApp, LinkedIn, Formspree).
- `team.js` — **datos del equipo**. Edite aquí la información de cada CV.
- `main.js` — menú móvil, modo claro/oscuro, tarjetas del equipo con búsqueda y filtros, perfil en ventana, formulario y animaciones.
- `img/` — favicon e imagen para compartir en redes (`og-image.png`).
- `404.html`, `robots.txt`, `sitemap.xml` — página de error y archivos para buscadores.

## Cómo actualizar el equipo

1. Abra `team.js` y reemplace los datos de ejemplo por los de cada consultor (nombre, cargo, área, resumen, formación, experiencia, especialidades).
2. Para las fotos, súbalas a `img/equipo/` y ponga la ruta en `foto` (p. ej. `"img/equipo/ana.jpg"`). Sin foto se muestran las iniciales.
3. Los filtros se generan solos a partir del campo `area`.

## Pendiente de completar

- Correo, teléfono, dirección y WhatsApp reales en `config.js`.
- Cifras de la sección de estadísticas (`data-count`).
- Formulario: cree un formulario gratuito en https://formspree.io y ponga su ID en `config.js` (`formspree`) para recibir los mensajes directo en su correo. Sin él, el formulario abre el programa de correo del visitante.
- Si cambia el nombre del repositorio o usa un dominio propio, actualice las URLs de `index.html` (canonical, og:*), `404.html`, `robots.txt` y `sitemap.xml`.
