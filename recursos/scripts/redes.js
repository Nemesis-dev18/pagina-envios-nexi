// Pega cada enlace completo entre las comillas. Si queda vacío, el icono se mantiene inactivo.
const redes = {
  instagram: "",
  facebook: "",
  linkedin: "",
  tiktok: "",
};

document.querySelectorAll("a[data-red]").forEach((icono) => {
  const enlace = redes[icono.dataset.red]?.trim();
  if (enlace && URL.canParse(enlace) && new URL(enlace).protocol === "https:") {
    icono.href = enlace;
    icono.removeAttribute("aria-disabled");
  }
});
