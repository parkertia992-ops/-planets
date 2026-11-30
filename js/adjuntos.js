// ═══════ PLANETS AI: MULTI-ADJUNTOS CON CUOTAS POR PLAN ═══════
let adjuntosPendientes = []; // [{ tipo:'imagen'|'link', data, nombre }]

const plusBtn = document.getElementById("plusBtn");
const attachPanel = document.getElementById("attachPanel");
const linkModal = document.getElementById("linkModal");
const fileInput = document.getElementById("fileInput");

// ── Cuotas según el plan (solo premium si pagó de verdad) ──
function cuotasAdjuntos() {
  const plan = (typeof window.planUsuario !== "undefined") ? window.planUsuario : "free";
  if (plan === "galaxia") return { imgMsg: 5, imgDia: 80, linkMsg: 5, linkDia: 60 };
  if (plan === "orbita")  return { imgMsg: 5, imgDia: 30, linkMsg: 3, linkDia: 20 };
  return { imgMsg: 5, imgDia: 5, linkMsg: 3, linkDia: 6 };
}

// ── Contador diario: ventana 24h con ancla (igual que los mensajes) ──
const VENTANA_ADJ = 24 * 60 * 60 * 1000;
function claveCuotaAdj() {
  const uid = (typeof usuarioActual !== "undefined" && usuarioActual) ? usuarioActual.id : "invitado";
  return "planets_adj_" + uid;
}
function leerCuotaAdj() {
  try {
    const e = JSON.parse(localStorage.getItem(claveCuotaAdj()) || "null");
    if (!e || (e.ancla && Date.now() >= e.ancla + VENTANA_ADJ)) return { img: 0, link: 0, ancla: null };
    return e;
  } catch { return { img: 0, link: 0, ancla: null }; }
}
function guardarCuotaAdj(e) { localStorage.setItem(claveCuotaAdj(), JSON.stringify(e)); }

function avisoAdj(texto) {
  // Aviso breve y amable, sin tecnicismos
  let av = document.getElementById("adjAviso");
  if (!av) {
    av = document.createElement("div");
    av.id = "adjAviso";
    document.body.appendChild(av);
  }
  av.textContent = texto;
  av.classList.add("visible");
  clearTimeout(av._t);
  av._t = setTimeout(() => av.classList.remove("visible"), 3000);
}

// ── Panel + ──
plusBtn.addEventListener("click", () => {
  linkModal.classList.add("hidden");
  attachPanel.classList.toggle("hidden");
  plusBtn.classList.toggle("abierto", !attachPanel.classList.contains("hidden"));
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#attachPanel") && !e.target.closest("#plusBtn") && !e.target.closest("#linkModal") && !e.target.closest("#chipsAdjuntos")) {
    cerrarPanelesAdjuntos();
  }
});
function cerrarPanelesAdjuntos() {
  attachPanel.classList.add("hidden");
  linkModal.classList.add("hidden");
  plusBtn.classList.remove("abierto");
}

// ── Imágenes (varias a la vez) ──
document.getElementById("attachCam").addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", async () => {
  const files = Array.from(fileInput.files || []).filter(f => f.type.startsWith("image/"));
  fileInput.value = "";
  if (!files.length) return;

  const c = cuotasAdjuntos();
  const cuota = leerCuotaAdj();
  const yaImg = adjuntosPendientes.filter(a => a.tipo === "imagen").length;

  for (const file of files) {
    const pendientesImg = adjuntosPendientes.filter(a => a.tipo === "imagen").length;
    if (pendientesImg >= c.imgMsg) { avisoAdj("Máximo " + c.imgMsg + " imágenes por mensaje."); break; }
    if (cuota.img + pendientesImg - yaImg + yaImg >= c.imgDia) { /* chequeo real abajo */ }
    const usadasHoy = cuota.img + (pendientesImg); // enviadas hoy + seleccionadas ahora
        if (usadasHoy >= c.imgDia) { 
      avisoAdj("Llegaste a tus " + c.imgDia + " imágenes de hoy. Se reinicia en 24h.");
      if (typeof avisarPremium === "function") {
        avisarPremium("¿Necesitas más imágenes HOY? Órbita: 30/día · Galaxia: 80/día.");
      }
      break; 
    }

    const dataUrl = await comprimirImagen(file);
    adjuntosPendientes.push({ tipo: "imagen", data: dataUrl, nombre: file.name });
  }
  pintarChipsAdjuntos();
  cerrarPanelesAdjuntos();
});

function comprimirImagen(file) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 1024 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      URL.revokeObjectURL(img.src);
      resolve(dataUrl);
    };
    img.src = URL.createObjectURL(file);
  });
}

// ── Links (varios, uno por uno) ──
document.getElementById("attachLink").addEventListener("click", () => {
  attachPanel.classList.add("hidden");
  linkModal.classList.remove("hidden");
  document.getElementById("linkInput").focus();
});

function confirmarLink() {
  let url = document.getElementById("linkInput").value.trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  try { new URL(url); } catch { return; }

  const c = cuotasAdjuntos();
  const cuota = leerCuotaAdj();
  const yaLinks = adjuntosPendientes.filter(a => a.tipo === "link").length;
  if (yaLinks >= c.linkMsg) { avisoAdj("Máximo " + c.linkMsg + " enlaces por mensaje."); return; }
    if (cuota.link + yaLinks >= c.linkDia) { 
    avisoAdj("Llegaste a tus " + c.linkDia + " enlaces de hoy. Se reinicia en 24h.");
    if (typeof avisarPremium === "function") {
      avisarPremium("¿Necesitas más enlaces HOY? Órbita: 20/día · Galaxia: 60/día.");
    }
    return; 
  }
  if (adjuntosPendientes.some(a => a.tipo === "link" && a.data === url)) { avisoAdj("Ese enlace ya está en la lista."); return; }

  adjuntosPendientes.push({ tipo: "link", data: url, nombre: url.replace(/^https?:\/\//, "").slice(0, 40) });
  document.getElementById("linkInput").value = "";
  pintarChipsAdjuntos();
  // El modal NO se cierra: puedes pegar otro link de una
}
document.getElementById("linkOk").addEventListener("click", confirmarLink);
document.getElementById("linkInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") confirmarLink();
  if (e.key === "Escape") cerrarPanelesAdjuntos();
});

// ── Chips de todos los adjuntos pendientes ──
function pintarChipsAdjuntos() {
  let cont = document.getElementById("chipsAdjuntos");
  if (cont) cont.remove();
  if (!adjuntosPendientes.length) return;

  cont = document.createElement("div");
  cont.id = "chipsAdjuntos";
  adjuntosPendientes.forEach((a, i) => {
    const chip = document.createElement("div");
    chip.className = "chip-adj";
    if (a.tipo === "imagen") {
      const im = document.createElement("img");
      im.src = a.data;
      chip.appendChild(im);
    } else {
      const ic = document.createElement("span");
      ic.className = "chip-link-icono";
      ic.textContent = "🔗";
      chip.appendChild(ic);
    }
    const nom = document.createElement("span");
    nom.className = "chip-nombre";
    nom.textContent = a.nombre;
    chip.appendChild(nom);
    const x = document.createElement("button");
    x.className = "chip-x";
    x.textContent = "×";
    x.title = "Quitar";
    x.addEventListener("click", () => {
      adjuntosPendientes.splice(i, 1);
      pintarChipsAdjuntos();
    });
    chip.appendChild(x);
    cont.appendChild(chip);
  });
  document.body.appendChild(cont);
}

// ── Lo consume app.js al enviar: descuenta la cuota AQUÍ (quitar chips no gasta) ──
function tomarAdjuntos() {
  if (!adjuntosPendientes.length) return [];
  const lista = adjuntosPendientes.slice();
  adjuntosPendientes = [];
  const cont = document.getElementById("chipsAdjuntos");
  if (cont) cont.remove();

  // Descontar del contador diario
  const cuota = leerCuotaAdj();
  cuota.img += lista.filter(a => a.tipo === "imagen").length;
  cuota.link += lista.filter(a => a.tipo === "link").length;
  if (!cuota.ancla) cuota.ancla = Date.now();
  guardarCuotaAdj(cuota);

  return lista;
}
