/* ─────────────────────────────────────────────────────────────
   DATOS DE LAS GALERÍAS  ·  Zonda Films
   Acá se define el ORDEN y las FILAS de cada galería.

   Cada categoría tiene "rows": una lista de filas.
   Cada fila es una lista de fotos que van JUNTAS en la misma
   línea horizontal. Una fila con una sola foto = ocupa el ancho.

   Para reordenar: cambiá el orden dentro de "rows".
   Para agrupar en una línea: poné varias fotos en la misma fila.
   (Los nombres son los archivos dentro de la carpeta "folder".)
   ───────────────────────────────────────────────────────────── */
window.GALLERIES = {

  performers: {
    title: "Performers",
    folder: "web/performers",
    rows: [
      ["DC-4-121225-19.jpg"],
      ["DC-4-121225-58.jpg", "Debris-26.jpg"],
      ["Debris-8.jpg", "Debris-56.jpg", "Debris-14.jpg", "Debris-16.jpg"],
      ["Debris-41.jpg", "Debris-28.jpg"],
      ["Debris-21.jpg"],
      ["Debris-23.jpg", "Debris-58.jpg"],
      ["DC-4-121225-12.jpg"],
      ["Debris-63.jpg"],
      ["Debris-64.jpg", "Debris-66.jpg"],
      ["DSC00481-Mejorado-NR.jpg"],
      ["DSC01513-Mejorado-NR.jpg", "DSC01516-Mejorado-NR.jpg", "DSC01521-Mejorado-NR.jpg"]
    ]
  },

  concerts: {
    title: "Concerts & Events",
    folder: "web/concerts",
    rows: [
      ["SRJUAN-22.jpg"],
      ["SRJUAN-24.jpg"],
      ["SRJUAN-39.jpg", "SRJUAN-37.jpg"],
      ["SRJUAN-41.jpg"],
      ["SRJUAN-23.jpg", "SRJUAN-36.jpg"],
      ["CoolumBeer-46.jpg", "Coolum Beer-41.jpg"],
      ["Karaka-42.jpg"],
      ["Karaka-46.jpg"],
      ["Karaka-53.jpg", "Karaka-65.jpg"],
      ["Karaka-48.jpg", "Karaka-49.jpg"]
    ]
  },

  people: {
    title: "People",
    folder: "web/people",
    rows: [
      ["Georgi/Georgi-Parque-42.jpg", "Georgi/Georgi-Parque-26.jpg"],
      ["Georgi/Georgi-Parque-73.jpg", "Georgi/Georgi-Parque-67.jpg"],
      ["TWW/TWW-59.jpg", "TWW/TWW-61.jpg"],
      ["TWW/TWW-69.jpg", "TWW/TWW-73.jpg", "TWW/TWW-71.jpg"]
    ]
  }

};
