"""Cortes mensuales (T-130): la corrida diaria agrega el corte del mes que cerró sin volver a entrenar los doce."""
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from pipeline.cortes import CONTRATOS_CORTE, cortes_esperados, cortes_publicados, corte_completo, planificar

ARCHIVOS = {n: f'{n}_contrato.json' for n in CONTRATOS_CORTE}


def sesiones(desde, hasta):
    """Días hábiles (lunes a viernes) entre dos fechas, en ISO; basta para la regla de fin de mes."""
    d, fin, salida = date.fromisoformat(desde), date.fromisoformat(hasta), []
    while d <= fin:
        if d.weekday() < 5:
            salida.append(d.isoformat())
        d += timedelta(days=1)
    return salida


def crear_corte(raiz, fecha, completo=True):
    carpeta = Path(raiz) / fecha
    carpeta.mkdir(parents=True)
    for n in CONTRATOS_CORTE:
        (carpeta / ARCHIVOS[n]).write_text('{}', encoding='utf-8')
    if completo:
        (carpeta / 'auditoria.json').write_text('{}', encoding='utf-8')


class CortesMensuales(unittest.TestCase):
    def test_doce_cierres_de_mes_previos_al_mes_de_la_ultima_sesion(self):
        # El caso de diciembre de 2026: el 30-nov entra y el 28-nov de 2025 sale
        esperados = cortes_esperados(sesiones('2025-10-01', '2026-12-03'))
        self.assertEqual(len(esperados), 12)
        self.assertEqual(esperados[0], '2025-12-31')
        self.assertEqual(esperados[-1], '2026-11-30')
        # Todavía en noviembre, el último corte es octubre
        self.assertEqual(cortes_esperados(sesiones('2025-10-01', '2026-11-27'))[-1], '2026-10-30')
        self.assertEqual(cortes_esperados([]), [])

    def test_igual_a_la_regla_del_validador_y_de_la_prueba_de_datos(self):
        fechas = sesiones('2024-01-01', '2026-12-03')
        ultimo = fechas[-1]
        meses = {f[:7]: f for f in fechas if f[:7] < ultimo[:7]}
        self.assertEqual(cortes_esperados(fechas), list(meses.values())[-12:])

    def test_diario_y_cortes_reutilizan_y_entrenan_solo_el_que_falta(self):
        esperados = cortes_esperados(sesiones('2025-10-01', '2026-12-03'))
        publicados = set(cortes_esperados(sesiones('2025-10-01', '2026-11-27')))  # índice de noviembre
        for modo in ['diario', 'cortes']:
            reutilizar, generar = planificar(esperados, publicados, modo)
            self.assertEqual(generar, ['2026-11-30'], modo)
            self.assertEqual(reutilizar, esperados[:-1], modo)
            self.assertNotIn('2025-11-28', reutilizar, 'el corte que sale de la ventana no se copia')

    def test_completo_vuelve_a_entrenar_los_doce(self):
        esperados = cortes_esperados(sesiones('2025-10-01', '2026-12-03'))
        self.assertEqual(planificar(esperados, set(esperados), 'completo'), ([], esperados))

    def test_sin_cambio_de_mes_no_entrena_nada(self):
        esperados = cortes_esperados(sesiones('2025-10-01', '2026-12-03'))
        self.assertEqual(planificar(esperados, set(esperados), 'diario'), (esperados, []))

    def test_solo_se_reutiliza_un_corte_completo(self):
        with tempfile.TemporaryDirectory() as tmp:
            crear_corte(tmp, '2026-09-30')
            crear_corte(tmp, '2026-10-30', completo=False)  # sin auditoría: se vuelve a entrenar
            (Path(tmp) / 'index.json').write_text('{}', encoding='utf-8')  # no es una carpeta de corte
            self.assertTrue(corte_completo(Path(tmp) / '2026-09-30', ARCHIVOS))
            self.assertFalse(corte_completo(Path(tmp) / '2026-10-30', ARCHIVOS))
            self.assertEqual(cortes_publicados(tmp, ARCHIVOS), {'2026-09-30'})
            self.assertEqual(cortes_publicados(Path(tmp) / 'no-existe', ARCHIVOS), set())


if __name__ == '__main__':
    unittest.main()
