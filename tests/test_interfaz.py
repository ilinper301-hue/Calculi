"""Prueba local en Chromium con perfiles efímeros. Requiere Playwright para Python."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import which
from threading import Thread

from playwright.sync_api import sync_playwright


class Servidor(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def probar(p):
    errores = []
    p.on("pageerror", lambda exc: errores.append(str(exc)))
    p.set_default_timeout(5000)
    p.goto(url)
    js = p.evaluate
    p.locator(".splash").wait_for(state="detached")
    js("""() => {
        window.original = Storage.prototype.setItem;
        Storage.prototype.setItem = function(k,v) {
            if (k==='calc.v1') throw new DOMException('Full','QuotaExceededError');
            original.call(this,k,v);
        };
        finWel(false);
        crearAlumno('Demo', 1);
        go('inicio');
    }""")
    assert p.locator("#sinGuardar").is_visible()
    js("()=>{Storage.prototype.setItem = original}")
    p.get_by_text("Reintentar", exact=True).click()
    assert js("JSON.parse(localStorage.getItem(KEY)).alu[0].n") == "Demo"
    assert not p.locator("#sinGuardar").count()
    # El mapa respeta el curso, el trimestre y los bloqueos del motor.
    p.get_by_text("Trucos", exact=True).first.click()
    assert p.locator(".parada .siguiente-mapa").count() == 1
    p.locator(".parada .cerrada").first.click()
    assert js("scr==='mapa'")
    p.locator(".parada .siguiente-mapa").click()
    assert js("scr==='estr' && EID==='versincontar'")
    p.get_by_text("Mapa de trucos",exact=True).click()
    total = 0
    for curso in range(1,7):
        p.locator(".cab-mapa select").select_option(str(curso))
        for trimestre in range(3):
            p.locator(".trimestres button").nth(trimestre).click()
            total += p.locator(".parada").count()
            assert js("""()=>{const botones=[...document.querySelectorAll('.parada button')];
                const es=ESTR.delCurso(VCURSO).filter(e=>e.tri===trimestreMapa);
                return botones.length>0 && botones.length===es.length && botones.every((b,i)=>
                  b.textContent.includes(es[i].n) && b.classList.contains('cerrada')!==abierta(alumno(),es[i])
                  && b.scrollWidth<=b.clientWidth+1)}""")
    assert total == 88
    p.locator(".cab-mapa select").select_option('1')
    p.locator(".premio-mapa").click()
    assert js("scr==='estr' && EID==='versincontar'")
    js("go('inicio')")
    p.get_by_role("button", name="Juegos", exact=True).focus()
    p.keyboard.press("Enter")
    p.get_by_text("Prueba inicial", exact=True).click()
    js("()=>{while(scr==='ej'){SES.ultBien=false;siguiente()}}")
    assert js("alumno().diagnostico.length===ESTR.delCurso(1).length")
    js("""()=>{EID='amigos10'; empezar('reto'); SES.items[0].nivel=2; pintar()}""")
    p.get_by_text("Ayuda", exact=True).click()
    js("responder(actual().r)")
    assert js("alumno().historial.at(-1).r==='ayuda' && SES.ok===0")
    js("()=>{siguiente();while(scr==='ej'){responder(actual().r);siguiente()}}")
    p.get_by_text("Practicar lo que me ha costado").click()
    assert js("SES.tipo==='guiada' && SES.comprobar[0]==='amigos10'")
    js("()=>{siguiente();responder(actual().r);siguiente()}")
    assert js("RES.tipo==='refuerzo' && RES.ok===1")
    js("""()=>{EST.ajustes.perfil='docente';TZ.tab='clase';go('tz')}""")
    p.locator("#asignar").select_option("versincontar")
    p.get_by_text("Toda la clase",exact=True).click()
    p.get_by_text("Asignar 5 ejercicios").click()
    js("go('inicio')")
    p.get_by_text("Tarea ·",exact=False).first.click()
    js("()=>{while(scr==='ej'){responder(actual().r);siguiente()}}")
    assert js("alumno().tarea.aciertos===5")
    js("go('inicio')")
    p.locator(".mision button").click()
    assert js("SES.tipo==='mision'")
    js("()=>{while(scr==='ej'){responder(actual().r);siguiente()}}")
    assert js("alumno().mision===hoy()")
    js("go('inicio')")
    for width in (320,390,768,1024):
        p.set_viewport_size({"width":width,"height":800})
        assert js("document.documentElement.scrollWidth<=innerWidth")
    js("async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready}")
    p.wait_for_function("!!navigator.serviceWorker.controller")
    p.context.set_offline(True)
    p.reload()
    assert js("alumno().tarea.hechas===5 && alumno().historial.length>=10")
    assert p.locator(".mision").is_visible()
    # Práctica libre de la decena desde Juegos, también sin conexión.
    p.get_by_role("button", name="Juegos", exact=True).click()
    p.get_by_text("Completa la decena", exact=True).click()
    fichas = p.frame_locator('iframe[title="Completa la decena"]')
    fichas.locator(".pool button").first.drag_to(fichas.locator("[data-hole]").last)
    fichas.locator(".pool button").first.click()
    fichas.get_by_text("Continuar",exact=True).click()
    fichas.get_by_role("button",name="3",exact=True).click()
    fichas.get_by_text("Ver fichas",exact=True).click()
    fichas.get_by_role("button",name="13",exact=True).click()
    assert fichas.get_by_text("¡Lo has conseguido!",exact=True).is_visible()
    fichas.locator(".brand").click()
    assert p.locator("#actividades").is_visible()
    js("()=>{EID='completar10';go('estr')}")
    p.get_by_text("Practicar con fichas",exact=True).click()
    fichas.locator(".pool button").first.wait_for()
    fichas.locator(".brand").click()
    assert js("scr==='estr' && EID==='completar10'")
    assert not errores, errores


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1",0),partial(Servidor,directory=str(root))) as servidor:
        url = f"http://127.0.0.1:{servidor.server_port}/"
        Thread(target=servidor.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(executable_path=which("chromium"))
            probar(browser.new_page(reduced_motion="reduce"))
            browser.close()
        servidor.shutdown()
    print("Interfaz y recarga sin conexión correctas")
