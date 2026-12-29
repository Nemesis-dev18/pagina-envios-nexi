// El registro de la elección y la preferencia opcional de movimiento son independientes.
(() => {
  const aviso = "nexi_aviso";
  const pausa = "nexi_pausa";
  const duracion = 180 * 86400;
  const web = /^https?:$/.test(location.protocol);

  function leer(nombre) {
    try {
      if (web) {
        const inicio = nombre + "=";
        return document.cookie
          .split(";")
          .map((c) => c.trim())
          .find((c) => c.startsWith(inicio))
          ?.slice(inicio.length);
      }
      if (nombre === pausa) return sessionStorage.getItem(nombre);
      const [valor, vence] = (localStorage.getItem(nombre) || "").split("|");
      if (Number(vence) > Date.now()) return valor;
      if (valor) localStorage.removeItem(nombre);
    } catch {}
  }
  function guardar(nombre, valor) {
    try {
      if (web) {
        const plazo = !valor
          ? "; Max-Age=0"
          : nombre === aviso
            ? "; Max-Age=" + duracion
            : "";
        document.cookie =
          nombre +
          "=" +
          (valor || "") +
          "; Path=/; SameSite=Lax" +
          plazo +
          (location.protocol === "https:" ? "; Secure" : "");
      } else if (!valor) {
        (nombre === pausa ? sessionStorage : localStorage).removeItem(nombre);
      } else if (nombre === aviso) {
        localStorage.setItem(
          nombre,
          valor + "|" + (Date.now() + duracion * 1000),
        );
      } else sessionStorage.setItem(nombre, valor);
    } catch {} // La página puede funcionar sin almacenamiento.
  }
  function decision() {
    const dato = leer(aviso);
    return ["v2-si", "v2-no"].includes(dato) ? dato : null;
  }
  // "Entendido" en la versión anterior no autorizaba guardar preferencias.
  if (leer(aviso) === "1") guardar(aviso, null);
  if (decision() !== "v2-si" && leer(pausa)) guardar(pausa, null);
  let enPausa = decision() === "v2-si" && leer(pausa) === "1";
  window.nexiPreferencias = {
    get pausa() {
      return enPausa;
    },
    set pausa(valor) {
      enPausa = Boolean(valor);
      if (decision() === "v2-si") guardar(pausa, enPausa ? "1" : null);
    },
  };

  const opciones = `
    <button type="button" class="eleccion" data-opcion="v2-no">Rechazar</button>
    <button type="button" class="eleccion" data-opcion="v2-si">Aceptar</button>`;
  const banner = document.createElement("aside");
  banner.className = "aviso";
  banner.setAttribute("aria-labelledby", "cookies-titulo");
  banner.hidden = !!decision();
  banner.innerHTML = `
    <div><strong id="cookies-titulo">${web ? "Cookies de NexiEnvios" : "Preferencias de esta copia local"}</strong>
    <p>¿Quieres que recordemos si pausas las animaciones durante esta sesión?
    Puedes cotizar y rastrear sin aceptar. Guardamos tu respuesta durante 180 días.
    No usamos cookies de publicidad ni de analítica.</p></div>
    <div class="acciones"><button class="mas" type="button" aria-haspopup="dialog">Ver detalles</button>${opciones}</div>`;
  const panel = document.createElement("dialog");
  panel.className = "preferencias";
  panel.setAttribute("aria-labelledby", "pref-title");
  panel.innerHTML = `
    <div class="contenido">
      <h2 id="pref-title" tabindex="-1" autofocus>Cookies y preferencias</h2>
      <p>Las cookies son pequeños datos que un sitio guarda en tu navegador para recordar tus elecciones.
      ${web ? "NexiEnvios solo usa cookies propias para estas dos funciones." : "Al abrir el archivo directamente, usamos el almacenamiento del navegador en lugar de cookies. Cada página puede recordar tus ajustes por separado."}</p>
      <dl>
        <dt>Tu decisión <span>180 días</span></dt>
        <dd><code>nexi_aviso</code> guarda si aceptaste o rechazaste la preferencia opcional. Así evitamos preguntarte en cada visita. Solo se crea cuando eliges una opción.</dd>
        <dt>Pausa de animaciones <span>Opcional · sesión</span></dt>
        <dd><code>nexi_pausa</code> recuerda la pausa al cambiar de página si la aceptas y pausas el movimiento. Se elimina al reanudarlo o al terminar la sesión. Si rechazas, aún puedes pausar la página actual.</dd>
      </dl>
      <details><summary>¿Qué pasa con los datos de mi envío?</summary>
        <p>Estas preferencias no guardan datos de cotización ni números de guía. Al continuar en WhatsApp, los datos del formulario pasan a ese servicio en el enlace para preparar tu mensaje, incluso antes de enviarlo. Al elegir el rastreo oficial, la transportadora recibe la guía. Cada servicio aplica su propia política de privacidad.</p>
      </details>
      <details><summary>¿Cómo cambio o elimino mi elección?</summary>
        <p>Abre «Cookies» al pie de cualquier página. Si eliges «Rechazar», eliminamos la preferencia opcional y recordamos tu rechazo. «Borrar mi elección» elimina ambos registros y vuelve a mostrar el aviso. Si bloqueas el almacenamiento en el navegador, el aviso puede reaparecer.</p>
        <p>Para consultar, corregir o solicitar la eliminación de tus datos, escribe a NexiEnvios Internacionales en <a href="mailto:nexienvios@gmail.com">nexienvios@gmail.com</a>.</p>
      </details>
      <p class="estado" role="status"></p>
      <button type="button" class="borrar">Borrar mi elección</button>
    </div>
    <div class="acciones"><button type="button" class="cerrar">Cerrar sin cambios</button>${opciones}</div>`;
  document.body.append(banner, panel);
  const abrir = () => {
    const actual = decision();
    panel.querySelector(".estado").textContent =
      actual === "v2-si"
        ? "Permites recordar la pausa."
        : actual === "v2-no"
          ? "Rechazaste la preferencia opcional."
          : "No hay una elección guardada.";
    panel.querySelector(".borrar").hidden = !actual;
    panel.querySelectorAll("details").forEach((d) => (d.open = false));
    panel.showModal();
    panel.querySelector(".contenido").scrollTop = 0;
  };
  document.querySelector("#cookies").onclick = abrir;
  banner.querySelector(".mas").onclick = abrir;
  panel.querySelector(".cerrar").onclick = () => panel.close();
  function elegir(valor) {
    guardar(aviso, valor);
    if (valor === "v2-si" && enPausa && decision() === "v2-si")
      guardar(pausa, "1");
    else if (leer(pausa)) guardar(pausa, null);
    if (panel.open) panel.close();
    banner.hidden = !!valor;
    if (!valor) banner.querySelector(".mas").focus({ preventScroll: true });
  }
  for (const zona of [banner, panel]) {
    zona
      .querySelectorAll("[data-opcion]")
      .forEach((b) => (b.onclick = () => elegir(b.dataset.opcion)));
  }
  panel.querySelector(".borrar").onclick = () => elegir(null);
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) banner.hidden = !!decision();
  });
})();
