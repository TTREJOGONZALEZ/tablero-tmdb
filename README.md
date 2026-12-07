# Tablero de películas con la API de TMDB

Tablero en Streamlit que consulta la API de [The Movie Database (TMDB)](https://www.themoviedb.org/) y muestra
cómo califica el público a las películas más votadas desde el año 2000.

- **Controles:** rango de años de estreno, géneros y mínimo de votos.
- **Indicadores:** películas, calificación promedio, mediana de votos y la mejor calificada.
- **Gráficas:** distribución (histograma de calificaciones), comparación (calificación por género),
  relación (votos vs. calificación) y evolución (calificación promedio por año).

Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB.

## Correr en tu equipo

1. Saca tu llave gratis en <https://www.themoviedb.org/settings/api> (cuenta gratuita, sin tarjeta).
2. Copia `secrets.toml.ejemplo` a `.streamlit/secrets.toml` y pon tu token real:
   ```toml
   tmdb_token = "tu-token"
   ```
   Sirve la **API Read Access Token** (larga, empieza con `eyJ`) o la **API Key** corta.
3. Instala y corre:
   ```
   pip install -r requirements.txt
   streamlit run app.py
   ```

`.streamlit/secrets.toml` está en `.gitignore`: **nunca se sube al repositorio.**

## Publicar en Streamlit Community Cloud

1. Sube a un repositorio **público** de GitHub: `app.py`, `requirements.txt`, `.gitignore`,
   `secrets.toml.ejemplo`, `README.md` y `.streamlit/config.toml`.
2. En <https://share.streamlit.io> → *Create app* → elige el repositorio, la rama `main` y el archivo `app.py`.
3. En *Advanced settings → Secrets* (o después en *Settings → Secrets*) pega:
   ```toml
   tmdb_token = "tu-token"
   ```
4. Abre la liga `.streamlit.app` desde el celular **con datos móviles**.
