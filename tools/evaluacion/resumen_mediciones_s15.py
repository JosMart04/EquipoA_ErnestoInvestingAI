"""Resumen de las mediciones antes/después del proyecto final (Lab 15, prompt P06).

Lee los CSV en el formato largo de la plantilla del docente
(pagina,metrica,repeticion,antes,despues,unidad,fecha,equipo_y_red) y, por cada página y métrica, calcula la mediana de
las repeticiones antes y después, la diferencia y el porcentaje de cambio. Escribe
docs/rendimiento/S15_resumen_medianas_PRUEBA_TECNICA_BOT.csv e imprime la tabla en Markdown para el informe.

Solo usa la biblioteca estándar de Python. Las cifras se recalculan aquí a partir de los CSV: nada se copia a mano.
Son pruebas técnicas de laboratorio (PRUEBA_TECNICA_BOT), no mediciones con personas ni datos de campo.

Uso (desde la raíz del repositorio):
    python tools/evaluacion/resumen_mediciones_s15.py [archivo.csv ...]
Sin argumentos, resume los dos CSV de T-133 que existan.
"""
import csv
import statistics
import sys
from collections import OrderedDict
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
DIR = RAIZ / "docs" / "rendimiento"
ENTRADAS = [DIR / "S15_mediciones_hallazgos_PRUEBA_TECNICA_BOT.csv", DIR / "S15_mediciones_antes_despues_PRUEBA_TECNICA_BOT.csv"]
SALIDA = DIR / "S15_resumen_medianas_PRUEBA_TECNICA_BOT.csv"


def numero(texto):
    """Convierte la celda en número; None si está vacía o no es numérica."""
    try:
        return float(texto)
    except (TypeError, ValueError):
        return None


def leer(ruta):
    with open(ruta, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def resumir(filas, origen):
    grupos = OrderedDict()
    for f in filas:
        grupos.setdefault((f["pagina"], f["metrica"], f["unidad"]), []).append(f)
    salida = []
    for (pagina, metrica, unidad), g in grupos.items():
        antes = [x for x in (numero(f["antes"]) for f in g) if x is not None]
        despues = [x for x in (numero(f["despues"]) for f in g) if x is not None]
        if not antes or not despues:
            continue
        m_a, m_d = statistics.median(antes), statistics.median(despues)
        dif = m_d - m_a
        # Porcentaje de cambio respecto de «antes»; sin definir si «antes» es 0
        pct = "" if m_a == 0 else round(100 * dif / abs(m_a), 1)
        salida.append(OrderedDict(origen=origen, pagina=pagina, metrica=metrica, unidad=unidad, repeticiones=len(g),
                                  mediana_antes=m_a, mediana_despues=m_d, diferencia=round(dif, 4), cambio_pct=pct,
                                  rotulo="PRUEBA_TECNICA_BOT"))
    return salida


def fmt(x):
    if x == "":
        return "—"
    return f"{x:g}" if isinstance(x, float) else str(x)


def main():
    rutas = [Path(a) for a in sys.argv[1:]] or [r for r in ENTRADAS if r.exists()]
    if not rutas:
        sys.exit("No hay CSV de mediciones S15 en docs/rendimiento/")
    filas = []
    for r in rutas:
        filas += resumir(leer(r), r.name)
    with open(SALIDA, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(filas[0].keys()), lineterminator="\n")
        w.writeheader()
        w.writerows(filas)
    print("| Página | Métrica | Mediana antes | Mediana después | Diferencia | Cambio | Unidad |")
    print("|---|---|---|---|---|---|---|")
    for f in filas:
        pct = "—" if f["cambio_pct"] == "" else f"{f['cambio_pct']:+g} %"
        print(f"| {f['pagina']} | {f['metrica']} | {fmt(f['mediana_antes'])} | {fmt(f['mediana_despues'])} | {fmt(f['diferencia'])} | {pct} | {f['unidad']} |")
    print(f"\n{len(filas)} filas → {SALIDA.relative_to(RAIZ)}")


if __name__ == "__main__":
    main()
