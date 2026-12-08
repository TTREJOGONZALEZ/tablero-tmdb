# Radar OLHSA – Battle Card Viva

App web que compara precios de notebooks HP, Lenovo y Dell en tiendas de México, usando las battle cards de OLHSA.

## Cómo abrirla en Visual Studio Code

1. En VS Code: **Archivo → Abrir carpeta…** y elige la carpeta `olhsa-radar`.
2. Instala la extensión **Live Server** (de Ritwick Dey) desde el panel de Extensiones.
3. Clic derecho en `index.html` → **Open with Live Server**. Se abre en el navegador y se recarga sola cada vez que guardas un cambio.

Otra forma, sin VS Code: doble clic en `index.html`.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la página y animación de entrada |
| `css/styles.css` | Colores, letras y diseño (colores de marca al inicio) |
| `js/app.js` | Lógica: comparaciones, gráfica, tablas, carga de archivos |
| `js/data.js` | Datos de ejemplo: reporte Cyberpuerta (3 nov) + búsqueda Mystery Shopper |
| `assets/logo-olhsa.png` | Logo |
| `datos-mystery-shopper.csv` | Resultado del agente, por si se quiere volver a cargar |

## Cargar datos nuevos

Al final de la página, en **"Cargar resultados del agente"**, pega la tabla que entrega el Mystery Shopper (CSV o tabla) o arrastra un Excel. Lo cargado se guarda en ese navegador; **"Restaurar ejemplo"** regresa a los datos originales.

## Necesita internet solo para

- La tipografía (Hanken Grotesk). Sin internet usa la letra del sistema.
- Leer archivos Excel (.xlsx). CSV y texto pegado funcionan sin internet.
