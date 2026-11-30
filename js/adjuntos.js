// ═══════ PLANETS AI: ADJUNTOS (imagen + enlace) ═══════
let adjuntoPendiente = null; // { tipo: 'imagen'|'link', data, nombre }

const plusBtn = document.getElementById("plusBtn");
const attachPanel = document.getElementById("attachPanel");
const linkModal = document.getElementById("linkModal");
const fileInput = document.getElementById("fileInput");

plusBtn.addEventListener("click", () => {
  linkModal.classList.add("hidden");
  attachPanel.classList.toggle("hidden");
  plusBtn.classList.toggle("abierto", !attachPanel.classList.contains("hidden"));
});

document.addEventListener("click", (e) => {
  if (!e.target.closest("#attachPanel") && !e.target.closest("#plusBtn") && !e.target.closest("#linkModal")) {
    attachPanel.classList.add("hidden");
    linkModal.classList.add("hidden");
    plusBtn.classList.remove("abierto");
  }
});

// ── Cámara: elegir imagen ──
document.getElementById("attachCam").addEventListener("click", () => fileInput.click());

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  fileInput.value = "";
  if (!file || !file.type.startsWith("image/")) return;

  // Comprimir: máx 1024px, JPEG 0.85 (Groq acepta hasta 20MB, sobrados)
  const img = new Image();
  img.onload = () => {
    const escala = Math.min(1, 1024 / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * escala);
    canvas.height = Math.round(img.height * escala);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    URL.revokeObjectURL(img.src);
    adjuntoPendiente = { tipo: "imagen", data: dataUrl, nombre: file.name };
    pintarChipAdjunto();
    cerrarPanelesAdjuntos();
  };
  img.src = URL.createObjectURL(file);
});

// ── Enlace: pegar URL ──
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
  adjuntoPendiente = { tipo: "link", data: url, nombre: url.replace(/^https?:\/\//, "").slice(0, 40) };
  document.getElementById("linkInput").value = "";
  pintarChipAdjunto();
  cerrarPanelesAdjuntos();
}
document.getElementById("linkOk").addEventListener("click", confirmarLink);
document.getElementById("linkInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") confirmarLink();
  if (e.key === "Escape") cerrarPanelesAdjuntos();
});

function cerrarPanelesAdjuntos() {
  attachPanel.classList.add("hidden");
  linkModal.classList.add("hidden");
  plusBtn.classList.remove("abierto");
}

// ── Chip visual del adjunto listo ──
function pintarChipAdjunto() {
  let chip = document.getElementById("chipAdjunto");
  if (chip) chip.remove();
  if (!adjuntoPendiente) return;

  chip = document.createElement("div");
  chip.id = "chipAdjunto";
  if (adjuntoPendiente.tipo === "imagen") {
    const im = document.createElement("img");
    im.src = adjuntoPendiente.data;
    chip.appendChild(im);
  }
  const nom = document.createElement("span");
  nom.className = "chip-nombre";
  nom.textContent = adjuntoPendiente.nombre;
  chip.appendChild(nom);

  const x = document.createElement("button");
  x.className = "chip-x";
  x.textContent = "×";
  x.title = "Quitar adjunto";
  x.addEventListener("click", () => { adjuntoPendiente = null; chip.remove(); });
  chip.appendChild(x);

  document.body.appendChild(chip);
}

// Lo consume app.js al enviar
function tomarAdjunto() {
  const a = adjuntoPendiente;
  adjuntoPendiente = null;
  const chip = document.getElementById("chipAdjunto");
  if (chip) chip.remove();
  return a;
}
