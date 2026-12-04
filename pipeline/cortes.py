"""Cortes mensuales del Modo real: cuáles se publican y cuáles hay que generar (T-130).

Regla única, la misma del validador (tools/validar_contrato.py) y de tests/datos/test_cortes.py: se publican los
cierres de los doce meses anteriores al mes de la última sesión. Este módulo no importa pandas ni modelos, para que
la regla se pueda probar sola.
"""
from pathlib import Path

CORTES_PUBLICADOS = 12
# Contratos con historia que guarda cada corte, además de su auditoría
CONTRATOS_CORTE = ('05', '06', '07', '08')


def cortes_esperados(sesiones, n=CORTES_PUBLICADOS):
    """Última sesión de cada uno de los n meses anteriores al mes de la última sesión (fechas ISO ordenadas)."""
    if not sesiones:
        return []
    mes_actual = sesiones[-1][:7]
    # El diccionario se queda con la última sesión de cada mes porque las sesiones vienen ordenadas
    ultimas = {f[:7]: f for f in sesiones if f[:7] < mes_actual}
    return list(ultimas.values())[-n:]


def corte_completo(carpeta, archivos):
    """Un corte publicado solo se reutiliza si tiene sus cuatro contratos y la auditoría."""
    carpeta = Path(carpeta)
    return carpeta.is_dir() and (carpeta / 'auditoria.json').is_file() and all(
        (carpeta / archivos[n]).is_file() for n in CONTRATOS_CORTE)


def cortes_publicados(carpeta_cortes, archivos):
    """Fechas de los cortes completos que ya están publicados en data_real/cortes."""
    carpeta_cortes = Path(carpeta_cortes)
    if not carpeta_cortes.is_dir():
        return set()
    return {c.name for c in carpeta_cortes.iterdir() if corte_completo(c, archivos)}


def planificar(esperados, publicados, modo):
    """Devuelve (reutilizar, generar).

    «completo» vuelve a entrenar los doce cortes (más de cuatro horas en el runner: solo a mano).
    «diario» y «cortes» reutilizan los publicados que siguen en la ventana y entrenan solo los que faltan: al empezar
    un mes, uno solo. Cada corte congela sus propios precios (auditoría), así que reutilizarlo no lo altera.
    """
    if modo == 'completo':
        return [], list(esperados)
    return [f for f in esperados if f in publicados], [f for f in esperados if f not in publicados]
