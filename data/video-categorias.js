/* ─────────────────────────────────────────────────────────────
   CARRUSELES DE VIDEO POR CATEGORÍA  (debajo del carrusel principal)

   Cada categoría es un objeto:
     title  : nombre de la categoría (título de la sección)
     verMas : (opcional) link a la página/sección con TODOS los videos.
              Dejalo "" si no querés mostrar el botón "Ver más".
     videos : SOLO 3-4 videos destacados de esa categoría. Cada uno:
              { file, title, youtube }
                file    → ruta del .mp4 liviano (dentro de "avances/")
                title   → título del video
                youtube → (opcional) link; si está, al click abre YouTube
     layout      : (opcional) "grid" = grilla fija 2x2 (sin scroll ni
                   flechas), en vez de la fila horizontal por defecto.
     showTitles  : (opcional) poné false para ocultar el nombre del
                   video debajo de la tarjeta (por defecto se muestra).

   Para agregar una categoría: copiá un bloque { ... } y editalo.
   Para agregar un video destacado: sumá un objeto dentro de "videos".

   ⚠️ Los videos de abajo son EJEMPLOS (reusan tus avances actuales) para
   que veas el diseño funcionando. Reemplazalos por los reales de cada
   categoría cuando quieras.
   ───────────────────────────────────────────────────────────── */
window.VIDEO_CATEGORIES = [
  {
    title: "Musicales",
    verMas: "",
    videos: [
      { file: "Planeta.mp4", title: "Planeta", youtube: "https://www.youtube.com/watch?v=Pinj1exBtJ4" },
      { file: "avances/The Lipsticks.mp4", title: "The Lipsticks", youtube: "https://www.youtube.com/watch?v=63RUfaK8ylQ" },
      { file: "avances/stonewaxvschucho.mp4", title: "In Whirling Splendour", youtube: "https://www.youtube.com/watch?v=Vk6FGto28C4" },
      { file: "avances/Rift.mp4", title: "Rift", youtube: "https://www.youtube.com/watch?v=l4_-5pU0Bh4" }
    ]
  },
  {
    title: "Institucionales",
    verMas: "",
    layout: "grid",
    showTitles: false,
    videos: [
      { file: "avances/Nielsen1.mp4", title: "Nielsen 1" },
      { file: "avances/Nielsen_2.mp4", title: "Nielsen 2" },
      { file: "avances/4x4_1.mp4", title: "4x4 1" },
      { file: "avances/4x4_2.mp4", title: "4x4 2" }
    ]
  },
  {
    title: "Cortos",
    verMas: "#",
    videos: [
      { file: "avances/Pasajero.mp4", title: "Pasajero" },
      { file: "avances/TurboKiller.mp4", title: "TurboKiller" }
    ]
  }
];
