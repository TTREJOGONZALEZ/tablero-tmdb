"""Tablero de películas con la API de TMDB (The Movie Database).

Herramientas de Visualización · IDIA224 · Unidad III
El token NO vive en este archivo: se lee de st.secrets["tmdb_token"].
"""

import altair as alt
import numpy as np
import pandas as pd
import requests
import streamlit as st

# ---------------------------------------------------------------------------
# Configuración general
# ---------------------------------------------------------------------------
st.set_page_config(page_title="Tablero de películas · TMDB", page_icon="🎬", layout="wide")

GRIS = "#B9C3D1"   # contexto
AZUL = "#1C4C9A"   # lo que destaco

BASE_URL = "https://api.themoviedb.org/3"
PAGINAS = 30          # 30 páginas x 20 películas = hasta 600 registros
AÑO_INICIO = 2000
MAX_GENEROS = 10      # la categoría queda entre 3 y 12 grupos (9 géneros + "Otros")


class ErrorAPI(Exception):
    """Error con un mensaje listo para mostrarse al usuario."""


# ---------------------------------------------------------------------------
# Consulta a la API (con caché)
# ---------------------------------------------------------------------------
def _peticion(ruta: str, token: str, params: dict) -> dict:
    """Hace una petición GET a TMDB y devuelve el JSON, o lanza ErrorAPI."""
    params = dict(params)
    headers = {"accept": "application/json"}
    # TMDB acepta dos tipos de llave: el "API Read Access Token" (largo, empieza con eyJ)
    # va en el encabezado; la "API Key" corta va como parámetro.
    if token.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {token}"
    else:
        params["api_key"] = token

    try:
        r = requests.get(f"{BASE_URL}{ruta}", headers=headers, params=params, timeout=15)
    except requests.exceptions.Timeout:
        raise ErrorAPI("La API de TMDB tardó demasiado en responder. Intenta de nuevo en un momento.")
    except requests.exceptions.ConnectionError:
        raise ErrorAPI("No hay conexión con la API de TMDB. Revisa tu internet.")

    if r.status_code == 401:
        raise ErrorAPI("TMDB rechazó el token (401). Revisa que el valor en Secrets sea correcto y esté vigente.")
    if r.status_code == 429:
        raise ErrorAPI("Se superó el límite de peticiones de TMDB (429). Espera unos segundos y recarga.")
    if r.status_code != 200:
        raise ErrorAPI(f"La API de TMDB respondió con un error ({r.status_code}).")

    try:
        return r.json()
    except ValueError:
        raise ErrorAPI("La API de TMDB no devolvió un JSON válido.")


@st.cache_data(ttl=60 * 60 * 6, show_spinner="Consultando TMDB…")
def cargar_peliculas(_token: str, paginas: int, año_inicio: int) -> pd.DataFrame:
    """Descarga películas populares desde `año_inicio` y las devuelve limpias.

    El token lleva guion bajo para que Streamlit no lo use en la llave de la caché.
    Si algo falla se lanza ErrorAPI, y Streamlit NO guarda en caché los errores.
    """
    generos = _peticion("/genre/movie/list", _token, {"language": "es-MX"})
    nombres = {g["id"]: g["name"] for g in generos.get("genres", [])}

    filas = []
    for pagina in range(1, paginas + 1):
        datos = _peticion(
            "/discover/movie",
            _token,
            {
                "language": "es-MX",
                "sort_by": "vote_count.desc",
                "primary_release_date.gte": f"{año_inicio}-01-01",
                "include_adult": "false",
                "vote_count.gte": 50,
                "page": pagina,
            },
        )
        resultados = datos.get("results", [])
        if not resultados:
            break
        for p in resultados:
            ids = p.get("genre_ids") or []
            filas.append(
                {
                    "id": p.get("id"),
                    "titulo": p.get("title"),
                    "fecha": p.get("release_date"),
                    "popularidad": p.get("popularity"),
                    "calificacion": p.get("vote_average"),
                    "votos": p.get("vote_count"),
                    "genero": nombres.get(ids[0], "Sin género") if ids else "Sin género",
                    "idioma": p.get("original_language"),
                }
            )

    df = pd.DataFrame(filas)
    if df.empty:
        return df

    # Limpieza
    df = df.drop_duplicates(subset="id")
    df["fecha"] = pd.to_datetime(df["fecha"], errors="coerce")
    for col in ["popularidad", "calificacion", "votos"]:
        df[col] = pd.to_numeric(df[col], errors="coerce")
    df = df.dropna(subset=["fecha", "popularidad", "calificacion", "votos"])
    df = df[(df["calificacion"] > 0) & (df["votos"] > 0)]
    df["año"] = df["fecha"].dt.year.astype(int)

    # Categoría con pocos grupos: los géneros más frecuentes y el resto en "Otros"
    principales = df["genero"].value_counts().index[: MAX_GENEROS - 1]
    df["genero"] = np.where(df["genero"].isin(principales), df["genero"], "Otros")
    return df.reset_index(drop=True)


# ---------------------------------------------------------------------------
# Token y carga de datos (con manejo de errores)
# ---------------------------------------------------------------------------
st.title("🎬 ¿Qué películas le gustan al público desde el año 2000?")
st.caption(
    "Datos de [The Movie Database (TMDB)](https://www.themoviedb.org/): las películas con más votos "
    f"estrenadas desde {AÑO_INICIO}. Este producto usa la API de TMDB pero no está avalado ni certificado por TMDB."
)

try:
    TOKEN = st.secrets["tmdb_token"]
except Exception:  # no existe secrets.toml o falta la llave
    TOKEN = None

if not TOKEN or str(TOKEN).strip() in ("", "AQUI_VA_TU_TOKEN"):
    st.error(
        "**Falta el token de TMDB.** En tu equipo agrégalo en `.streamlit/secrets.toml` y en Streamlit Cloud "
        "en *Settings → Secrets*, con la línea:\n\n`tmdb_token = \"tu-token\"`"
    )
    st.stop()

try:
    datos = cargar_peliculas(str(TOKEN).strip(), PAGINAS, AÑO_INICIO)
except ErrorAPI as e:
    st.error(f"**No se pudieron obtener los datos.** {e}")
    st.stop()
except Exception as e:  # cualquier otra cosa inesperada, sin pantalla roja
    st.error(f"**Ocurrió un error inesperado al consultar la API:** {type(e).__name__}")
    st.stop()

if datos.empty:
    st.warning("La API respondió, pero no devolvió películas. Intenta más tarde.")
    st.stop()

# ---------------------------------------------------------------------------
# Controles en la barra lateral
# ---------------------------------------------------------------------------
st.sidebar.header("Filtros")

año_min, año_max = int(datos["año"].min()), int(datos["año"].max())
rango_años = st.sidebar.slider("Años de estreno", año_min, año_max, (año_min, año_max), step=1)

generos_disp = sorted(datos["genero"].unique())
generos_sel = st.sidebar.multiselect(
    "Géneros", generos_disp, default=generos_disp, help="Género principal de cada película."
)

votos_min = st.sidebar.slider(
    "Mínimo de votos por película",
    min_value=0,
    max_value=int(datos["votos"].quantile(0.9)),
    value=0,
    step=500,
    help="Sube el mínimo para quedarte solo con películas muy votadas.",
)

st.sidebar.caption(f"Registros descargados: {len(datos):,}")

df = datos[
    datos["año"].between(*rango_años)
    & datos["genero"].isin(generos_sel)
    & (datos["votos"] >= votos_min)
]

if df.empty:
    st.warning("No hay películas con esos filtros. Amplía el rango de años, agrega géneros o baja el mínimo de votos.")
    st.stop()

# ---------------------------------------------------------------------------
# Indicadores
# ---------------------------------------------------------------------------
c1, c2, c3, c4 = st.columns(4)
c1.metric("Películas", f"{len(df):,}", delta=f"{len(df) / len(datos):.0%} del total", delta_color="off", delta_arrow="off")
c2.metric(
    "Calificación promedio",
    f"{df['calificacion'].mean():.2f} / 10",
    delta=f"{df['calificacion'].mean() - datos['calificacion'].mean():+.2f} vs. total",
)
c3.metric("Votos (mediana)", f"{df['votos'].median():,.0f}")
mejor = df.sort_values(["calificacion", "votos"], ascending=False).iloc[0]
c4.metric("Mejor calificada", f"{mejor['calificacion']:.1f}", delta=f"{mejor['titulo']} ({mejor['año']})", delta_color="off")

st.divider()


def titulo(texto: str, subtitulo: str = "") -> dict:
    return {"text": texto, "subtitle": subtitulo, "anchor": "start", "fontSize": 15, "subtitleColor": "#555", "offset": 8}


# ---------------------------------------------------------------------------
# Gráfica 1 · Distribución
# ---------------------------------------------------------------------------
q1, q3 = df["calificacion"].quantile([0.25, 0.75])
mediana = df["calificacion"].median()
extremos = ((df["calificacion"] < 5) | (df["calificacion"] > 8)).mean()
hist = (
    alt.Chart(df)
    .mark_bar(color=GRIS)
    .encode(
        x=alt.X("calificacion:Q", bin=alt.Bin(step=0.25), title="Calificación promedio (puntos, escala 0–10)"),
        y=alt.Y("count():Q", title="Número de películas"),
        tooltip=[alt.Tooltip("count():Q", title="Películas")],
    )
)
linea_med = alt.Chart(pd.DataFrame({"m": [mediana]})).mark_rule(color=AZUL, size=2).encode(x="m:Q")
etiqueta_med = (
    alt.Chart(pd.DataFrame({"m": [mediana], "t": [f"mediana {mediana:.1f}"]}))
    .mark_text(color=AZUL, align="left", dx=4, dy=-4, fontWeight="bold")
    .encode(x="m:Q", y=alt.value(10), text="t:N")
)
g1 = (hist + linea_med + etiqueta_med).properties(
    height=320,
    title=titulo(
        f"La mitad de las películas califica entre {q1:.1f} y {q3:.1f}",
        f"Solo el {extremos:.0%} queda por debajo de 5 o por encima de 8: los casos extremos son raros"
        if extremos < 0.15 else f"El {extremos:.0%} queda por debajo de 5 o por encima de 8",
    ),
)

# ---------------------------------------------------------------------------
# Gráfica 2 · Comparación
# ---------------------------------------------------------------------------
por_genero = (
    df.groupby("genero")
    .agg(calificacion=("calificacion", "mean"), peliculas=("id", "count"))
    .reset_index()
    .sort_values("calificacion", ascending=False)
)
top = por_genero.iloc[0]
fondo = por_genero.iloc[-1]
por_genero["destacado"] = np.where(por_genero["genero"] == top["genero"], "si", "no")
base2 = alt.Chart(por_genero).encode(
    y=alt.Y("genero:N", sort="-x", title=None),
    x=alt.X("calificacion:Q", title="Calificación promedio (puntos, escala 0–10)", scale=alt.Scale(zero=False, padding=20)),
    color=alt.Color("destacado:N", scale=alt.Scale(domain=["si", "no"], range=[AZUL, GRIS]), legend=None),
    tooltip=[
        alt.Tooltip("genero:N", title="Género"),
        alt.Tooltip("calificacion:Q", title="Calificación", format=".2f"),
        alt.Tooltip("peliculas:Q", title="Películas"),
    ],
)
g2 = (
    (base2.mark_circle(size=180, opacity=1) + base2.mark_text(align="left", dx=10).encode(text=alt.Text("calificacion:Q", format=".2f")))
    .properties(
        height=320,
        title=titulo(
            f"{top['genero']} es el género mejor calificado ({top['calificacion']:.2f})",
            f"{fondo['genero']} queda al final con {fondo['calificacion']:.2f}",
        ),
    )
)

# ---------------------------------------------------------------------------
# Gráfica 3 · Relación
# ---------------------------------------------------------------------------
df_rel = df.assign(log_votos=np.log10(df["votos"]))
r = df_rel["log_votos"].corr(df_rel["calificacion"]) if len(df_rel) > 2 else float("nan")
if np.isnan(r):
    frase = "Con tan pocas películas no se puede medir la relación"
elif r >= 0.5:
    frase = f"Las películas más votadas también son las mejor calificadas (r = {r:.2f})"
elif r >= 0.2:
    frase = f"A más votos, calificación algo más alta, aunque con mucha dispersión (r = {r:.2f})"
elif r > -0.2:
    frase = f"El número de votos casi no dice nada de la calificación (r = {r:.2f})"
else:
    frase = f"Las películas más votadas tienden a calificar más bajo (r = {r:.2f})"

puntos = (
    alt.Chart(df_rel)
    .mark_circle(color=GRIS, opacity=0.7, size=40)
    .encode(
        x=alt.X("votos:Q", scale=alt.Scale(type="log"), title="Votos recibidos (número de votos, escala logarítmica)"),
        y=alt.Y("calificacion:Q", scale=alt.Scale(zero=False), title="Calificación promedio (puntos, 0–10)"),
        tooltip=[
            alt.Tooltip("titulo:N", title="Película"),
            alt.Tooltip("año:Q", title="Año"),
            alt.Tooltip("votos:Q", title="Votos", format=","),
            alt.Tooltip("calificacion:Q", title="Calificación", format=".1f"),
        ],
    )
)
tendencia = (
    alt.Chart(df_rel)
    .transform_regression("log_votos", "calificacion")
    .transform_calculate(votos="pow(10, datum.log_votos)")
    .mark_line(color=AZUL, size=3)
    .encode(x="votos:Q", y="calificacion:Q")
)
g3 = (puntos + tendencia).properties(
    height=320, title=titulo(frase, "Cada punto es una película; la línea azul es la tendencia")
)

# ---------------------------------------------------------------------------
# Gráfica 4 · Evolución
# ---------------------------------------------------------------------------
por_año = (
    df.groupby("año")
    .agg(calificacion=("calificacion", "mean"), peliculas=("id", "count"))
    .reset_index()
)
# Para el título solo comparo años con suficientes películas (un año con 1 o 2 películas engaña)
años_solidos = por_año[por_año["peliculas"] >= 5]
if len(años_solidos) < 2:
    años_solidos = por_año
if len(años_solidos) >= 2:
    a0, a1 = años_solidos.iloc[0], años_solidos.iloc[-1]
    cambio = a1["calificacion"] - a0["calificacion"]
    verbo = "subió" if cambio > 0.05 else "bajó" if cambio < -0.05 else "se mantuvo"
    titulo4 = (
        f"La calificación promedio {verbo} de {a0['calificacion']:.2f} ({int(a0['año'])}) "
        f"a {a1['calificacion']:.2f} ({int(a1['año'])})"
    )
else:
    titulo4 = f"Solo hay datos de {int(por_año['año'].iloc[0])}: amplía el rango para ver la tendencia"
pico = por_año.loc[por_año["peliculas"].idxmax()]

linea = (
    alt.Chart(por_año)
    .mark_line(color=AZUL, point=alt.OverlayMarkDef(color=AZUL, size=40))
    .encode(
        x=alt.X("año:O", title="Año de estreno", axis=alt.Axis(labelAngle=-45)),
        y=alt.Y("calificacion:Q", scale=alt.Scale(zero=False), title="Calificación promedio (puntos, 0–10)"),
        tooltip=[
            alt.Tooltip("año:O", title="Año"),
            alt.Tooltip("calificacion:Q", title="Calificación", format=".2f"),
            alt.Tooltip("peliculas:Q", title="Películas"),
        ],
    )
)
g4 = linea.properties(
    height=320,
    title=titulo(titulo4, f"El año con más películas en la muestra es {int(pico['año'])} ({int(pico['peliculas'])})"),
)

# ---------------------------------------------------------------------------
# Acomodo
# ---------------------------------------------------------------------------
def mostrar(col, grafica):
    col.altair_chart(grafica.properties(padding={"top": 16, "left": 5, "right": 5, "bottom": 5}), width="stretch")


fila1 = st.columns(2)
mostrar(fila1[0], g1)
mostrar(fila1[1], g2)
fila2 = st.columns(2)
mostrar(fila2[0], g3)
mostrar(fila2[1], g4)

with st.expander("Ver los datos filtrados"):
    st.dataframe(
        df[["titulo", "año", "genero", "calificacion", "votos", "popularidad"]]
        .sort_values("votos", ascending=False)
        .rename(columns={"titulo": "Película", "año": "Año", "genero": "Género", "calificacion": "Calificación",
                         "votos": "Votos", "popularidad": "Popularidad"}),
        hide_index=True,
        width="stretch",
    )
