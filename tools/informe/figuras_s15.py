"""Figura de resultados del informe final (Lab 15, prompt P06): LCP antes y después de las correcciones de T-133.

Lee docs/rendimiento/S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv (formato largo de la plantilla del docente) y
recalcula las medianas con la misma función que tools/evaluacion/resumen_mediciones_s15.py: ninguna cifra se copia a
mano. Dibuja un gráfico de pesas (antes → después) por página, un panel por ancho, y lo guarda en
docs/informe/figuras/S15_lcp_antes_despues.png.

Son mediciones de laboratorio (PRUEBA_TECNICA_BOT): un robot en un navegador, el mismo equipo y la misma red; no son
datos de campo ni de personas.

Requiere matplotlib (python -m pip install matplotlib). Uso, desde la raíz del repositorio:
    python tools/informe/figuras_s15.py
"""
import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.lines import Line2D  # noqa: E402

RAIZ = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAIZ / "tools" / "evaluacion"))
from resumen_mediciones_s15 import leer, resumir  # noqa: E402

ENTRADA = RAIZ / "docs" / "rendimiento" / "S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv"
SALIDA = RAIZ / "docs" / "informe" / "figuras" / "S15_lcp_antes_despues.png"
ANCHOS = ("1366", "390")
UMBRAL_LCP_MS = 2500  # «bueno» de Core Web Vitals (web.dev), el mismo umbral que usa la checklist de W14

# Paleta validada (skill dataviz, rampa ordinal de un solo tono): antes = azul 250, después = azul 600
ANTES, DESPUES = "#84b9f3", "#1757ac"
TINTA, TINTA_2, REJILLA, EJE = "#191919", "#666666", "#e7e7e7", "#c2c2c2"


def nombre_pagina(archivo, nav):
    """El rótulo del menú en es-PE (index.html es el Dashboard)."""
    clave = archivo.removesuffix(".html")
    return nav.get("dashboard" if clave == "index" else clave, clave)


def main():
    nav = json.loads((RAIZ / "locales" / "es-PE.json").read_text(encoding="utf-8"))["nav"]
    filas = [f for f in resumir(leer(ENTRADA), ENTRADA.name) if f["metrica"].startswith("LCP · ")]
    datos = {a: {f["pagina"]: f for f in filas if f["metrica"] == f"LCP · {a} px"} for a in ANCHOS}
    # El mismo orden de páginas en los dos paneles: de mayor a menor LCP «después» a 1366 px
    paginas = sorted(datos[ANCHOS[0]], key=lambda p: datos[ANCHOS[0]][p]["mediana_despues"])
    reps = sorted({f["repeticiones"] for f in filas})

    plt.rcParams.update({"font.family": ["Segoe UI", "DejaVu Sans"], "font.size": 9, "text.color": TINTA,
                         "axes.edgecolor": EJE, "xtick.color": TINTA_2, "ytick.color": TINTA})
    fig, ejes = plt.subplots(1, len(ANCHOS), figsize=(8.6, 0.42 * len(paginas) + 1.9), sharey=True, dpi=200)
    tope = max(UMBRAL_LCP_MS, max(max(f["mediana_antes"], f["mediana_despues"]) for f in filas)) * 1.08
    for eje, ancho in zip(ejes, ANCHOS):
        for y, pagina in enumerate(paginas):
            f = datos[ancho][pagina]
            eje.plot([f["mediana_antes"], f["mediana_despues"]], [y, y], color=EJE, linewidth=2, zorder=1,
                     solid_capstyle="round")
            eje.scatter([f["mediana_antes"]], [y], s=64, color=ANTES, edgecolors="white", linewidths=2, zorder=2)
            eje.scatter([f["mediana_despues"]], [y], s=64, color=DESPUES, edgecolors="white", linewidths=2, zorder=3)
        eje.axvline(UMBRAL_LCP_MS, color=TINTA_2, linewidth=1, linestyle=(0, (4, 3)), zorder=0)
        eje.text(UMBRAL_LCP_MS, len(paginas) - 0.35, " 2,5 s", color=TINTA_2, fontsize=8, va="bottom", ha="left")
        eje.set_xlim(0, tope)
        eje.set_ylim(-0.6, len(paginas) - 0.1)
        eje.set_yticks(range(len(paginas)), [nombre_pagina(p, nav) for p in paginas])
        eje.set_title(f"{ancho} px", fontsize=9.5, color=TINTA, loc="left", fontweight="bold")
        eje.set_xlabel("LCP mediano (ms)", color=TINTA_2)
        eje.grid(axis="x", color=REJILLA, linewidth=0.8)
        eje.set_axisbelow(True)
        for lado in ("top", "right", "left"):
            eje.spines[lado].set_visible(False)
        eje.tick_params(axis="y", length=0)
    leyenda = [Line2D([], [], marker="o", linestyle="", markersize=7, markerfacecolor=c, markeredgecolor="white",
                      label=t) for c, t in ((ANTES, "Antes (e614035)"), (DESPUES, "Después (T-133)"))]
    leyenda.append(Line2D([], [], color=TINTA_2, linewidth=1, linestyle=(0, (4, 3)),
                          label="Umbral «bueno» de LCP (2,5 s)"))
    fig.legend(handles=leyenda, loc="upper left", ncol=3, frameon=False, bbox_to_anchor=(0.01, 0.945), fontsize=8.5)
    fig.suptitle(f"LCP de las {len(paginas)} páginas afectadas por las correcciones, antes y después",
                 x=0.01, ha="left", fontsize=11, fontweight="bold")
    fig.text(0.01, 0.005, f"Mediana de {' y '.join(map(str, reps))} repeticiones por página y ancho; laboratorio "
             "(PRUEBA_TECNICA_BOT), mismo equipo y red. Fuente: S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv",
             fontsize=7.5, color=TINTA_2, ha="left", va="bottom")
    fig.tight_layout(rect=(0, 0.03, 1, 0.915))
    SALIDA.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(SALIDA, facecolor="white")
    print(f"{SALIDA.relative_to(RAIZ)} · {len(paginas)} páginas × {len(ANCHOS)} anchos")


if __name__ == "__main__":
    main()
