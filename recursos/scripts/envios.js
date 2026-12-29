const menu = document.querySelector("#toggle");
menu.onclick = () =>
  menu.setAttribute("aria-expanded", document.querySelector("nav").classList.toggle("open"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    menu.click();
    menu.focus();
  }
});
const quote = document.querySelector("#quote");
const lineas = ["573127554796", "573127562384"];
const mensaje = "Buen día, NexiEnvios. Quiero cotizar un envío internacional.";
const urlChat = (numero, texto) => "https://wa.me/" + numero + "?text=" + encodeURIComponent(texto);
const iconoWA = () => document.querySelector(".wa svg").cloneNode(true);
const selector = document.createElement("dialog");
selector.className = "lineas-wa";
selector.setAttribute("aria-labelledby", "titulo-wa");
selector.innerHTML = `
  <small>WhatsApp · NexiEnvios</small>
  <h2 id="titulo-wa">Elige un asesor</h2>
  <p>Ambos asesores atienden consultas de envíos internacionales.</p>
  <div class="opciones-wa"></div>
  <button type="button" class="cancelar-wa">Cancelar</button>`;
document.body.append(selector);
selector.querySelector(".cancelar-wa").onclick = () => selector.close();
function chat(texto = mensaje) {
  const opciones = selector.querySelector(".opciones-wa");
  opciones.replaceChildren();
  lineas.forEach((numero, indice) => {
    const boton = document.createElement("a");
    boton.href = urlChat(numero, texto);
    boton.target = "_blank";
    boton.rel = "noopener noreferrer";
    const telefono = numero.replace(/^(..)(...)(...)(....)$/, "+$1 $2 $3 $4");
    boton.innerHTML = `<span>Asesor ${indice + 1}</span><b>${telefono}</b><i aria-hidden="true"></i>`;
    boton.querySelector("i").append(iconoWA());
    boton.addEventListener("click", () => selector.close());
    opciones.append(boton);
  });
  selector.showModal();
}
document.querySelectorAll('a[href^="https://wa.me/"]').forEach((enlace) => {
  enlace.setAttribute("aria-haspopup", "dialog");
  enlace.addEventListener("click", (e) => {
    e.preventDefault();
    chat();
  });
});
// El número sigue llamando. El icono abre directamente el chat de esa línea.
document.querySelectorAll('a[href^="tel:+"]').forEach((tel) => {
  const numero = tel.getAttribute("href").slice(5);
  if (!lineas.includes(numero)) return;
  const fila = document.createElement("span");
  fila.className = "fila-telefono";
  const enlace = document.createElement("a");
  enlace.className = "wa-directo";
  enlace.href = urlChat(numero, mensaje);
  enlace.target = "_blank";
  enlace.rel = "noopener noreferrer";
  enlace.title = "WhatsApp +"+numero;
  enlace.setAttribute("aria-label", "Escribir por WhatsApp al +" + numero);
  enlace.append(iconoWA());
  tel.before(fila);
  fila.append(tel, enlace);
});
if (quote) {
  // Los dos selectores usan el mismo catálogo para evitar alias de un mismo país.
  const codigos =
    "AW AF AO AI AX AL AD AE AR AM AS AQ TF AG AU AT AZ BI BE BJ BQ BF BD BG BH BS BA BL BY BZ BM BO BR BB BN BT BV BW CF CA CC CH CL CN CI CM CD CG CK CO KM CV CR CU CW CX KY CY CZ DE DJ DM DK DO DZ EC EG ER EH ES EE ET FI FJ FK FR FO FM GA GB GE GG GH GI GN GP GM GW GQ GR GD GL GT GF GU GY HK HM HN HR HT HU ID IM IN IO IE IR IQ IS IL IT JM JE JO JP KZ KE KG KH KI KN KR KW LA LB LR LY LC LI LK LS LT LU LV MO MF MA MC MD MG MV MX MH MK ML MT MM ME MN MP MZ MR MS MQ MU MW MY YT NA NC NE NF NG NI NU NL NO NP NR NZ OM PK PA PN PE PH PW PG PL PR KP PT PY PS PF QA RE RO RU RW SA SD SN SG GS SH SJ SB SL SV SM SO PM RS SS ST SR SK SI SE SZ SX SC SY TC TD TG TH TJ TK TM TL TO TT TN TR TV TW TZ UG UA UM UY US UZ VA VC VE VG VI VN VU WF WS YE ZA ZM ZW".split(
      " ",
    );
  const nombres = new Intl.DisplayNames(["es-CO"], { type: "region" });
  const paises = codigos.map((c) => nombres.of(c)).sort((a, b) => a.localeCompare(b, "es"));
  const { paisOrigen, pais, recoleccion, origen } = quote.elements;
  recoleccion.checked = new URLSearchParams(location.search).get("recoleccion") === "1";
  function actualizarRecogida() {
    const activo = recoleccion.checked;
    const grupo = document.querySelector("#datos-recogida");
    const destino = document.querySelector("#destino-ciudad");
    grupo.hidden = grupo.disabled = !activo;
    origen.required = quote.elements.direccionRecogida.required = activo;
    const ciudad = origen.closest("label");
    if (activo) grupo.querySelector("legend").after(ciudad);
    else destino.before(ciudad);
    destino.classList.toggle("wide", activo);
    document.querySelector("#obligatoria").hidden = !recoleccion.checked;
  }
  recoleccion.addEventListener("change", actualizarRecogida);
  window.addEventListener("pageshow", actualizarRecogida);
  actualizarRecogida();
  for (const campo of [paisOrigen, pais]) {
    campo.add(new Option("Selecciona un país", ""));
    for (const nombre of paises) campo.add(new Option(nombre, nombre));
  }
  paisOrigen.value = "Colombia";
  const destino = new URLSearchParams(location.search).get("pais");
  if (paises.includes(destino)) pais.value = destino;
  function validarRuta() {
    const local = pais.value && pais.value === paisOrigen.value;
    pais.setCustomValidity(
      local ? "Solo hacemos envíos internacionales. Elige un país de destino distinto del origen." : "",
    );
    return !local;
  }
  for (const campo of [paisOrigen, pais]) campo.addEventListener("change", validarRuta);
  validarRuta();
  quote.onsubmit = (e) => {
    e.preventDefault();
    if (!validarRuta() || !quote.checkValidity()) return quote.reportValidity();
    const fields = new FormData(quote);
    const names = {
      oficina: "Atención",
      tipo: "Envío",
      recoleccion: "Recolección del paquete",
      direccionRecogida: "Dirección de recogida",
      indicaciones: "Indicaciones de recogida",
      paisOrigen: "País de origen",
      origen: "Ciudad de origen",
      pais: "País de destino",
      ciudad: "Ciudad y código postal",
      peso: "Peso (kg)",
      medidas: "Medidas (cm)",
      contenido: "Contenido",
    };
    chat(
      [
        mensaje,
        ...Array.from(fields)
          .filter(([, v]) => v.trim())
          .map(([k, v]) => names[k] + ": " + v.trim()),
      ].join("\n"),
    );
  };
}
const track = document.querySelector("#track");
if (track)
  track.onsubmit = (e) => {
    e.preventDefault();
    const { carrier, guia } = Object.fromEntries(new FormData(track));
    if (e.submitter?.value === "wa")
      return chat(mensaje + "\nConsulta de guía: " + guia + " (" + carrier + ")");
    const portal = {
      DHL: "https://www.dhl.com/co-es/home/rastreo.html?tracking-id=",
      FedEx: "https://www.fedex.com/fedextrack/?trknbr=",
      UPS: "https://www.ups.com/track?loc=es_CO&tracknum=",
    };
    location.assign(portal[carrier] + encodeURIComponent(guia));
  };
