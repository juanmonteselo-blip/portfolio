/* ─────────────────────────────────────────────────────────────
   IDIOMA DEL SITIO · Juan Pablo Montes

   Español es el idioma principal (audiencia en Argentina).
   Inglés queda disponible con el selector ES / EN del header.

   Cómo funciona:
     - Cada texto traducible tiene una clave acá (mismo texto en
       "es" y en "en").
     - En el HTML, el elemento lleva data-i18n="clave" (texto),
       data-i18n-placeholder="clave" (placeholder de input/textarea)
       o data-i18n-aria="clave" (aria-label).
     - script.js aplica el idioma guardado (o "es" por defecto) al
       cargar, y permite cambiarlo con el selector del header.

   Para agregar un texto traducible nuevo: sumá la clave acá (en
   los dos idiomas) y agregá el atributo data-i18n correspondiente
   en el HTML.
   ───────────────────────────────────────────────────────────── */
window.I18N = {
  es: {
    meta_title: "Juan Pablo Montes — Realizador Audiovisual y Fotógrafo",
    meta_description: "Juan Pablo Montes. Realizador audiovisual y fotógrafo de San Juan, Argentina.",

    menu_aria: "Menú",
    role_subtitle: "Realizador Audiovisual / Fotógrafo",

    nav_sobre_mi: "Sobre mí",
    nav_servicios: "Servicios",
    nav_contacto: "Contacto",

    sobre_mi_p1: "Formado en la escuela de Cine y Televisión La Metro (Córdoba), desarrollé mi carrera como filmmaker y fotógrafo en Australia, y hoy tengo base en San Juan, Argentina.",
    sobre_mi_p2: "A lo largo de mi trayectoria pasé por distintos roles —dirección, asistencia de dirección, cámara y postproducción— lo que me da una mirada integral de cada proyecto, desde la idea hasta el resultado final.",
    sobre_mi_p3: "Creo piezas visuales con identidad, sensibilidad y propósito. Trabajo junto a mis clientes durante todo el proceso creativo, transformando ideas en historias que conectan, con una mirada cinematográfica.",
    founder_role: "Filmmaker · Fotógrafo · Cinematógrafo.",

    servicio1_title: "Videoclips & Video Artístico",
    servicio1_desc: "Traduzco música en imágenes. Dirección de arte, narrativa visual y postproducción al servicio del artista.",
    servicio2_title: "Producción Cinematográfica",
    servicio2_desc: "Cortometrajes y proyectos de ficción con mirada de autor. Desde el guión hasta la sala de montaje.",
    servicio3_title: "Real Estate Visual",
    servicio3_desc: "Fotografía y video para propiedades residenciales y comerciales. Composición arquitectónica con luz natural.",
    servicio4_title: "Contenido Audiovisual",
    servicio4_desc: "Producción de contenido para marcas, redes sociales y plataformas digitales.",
    servicio5_title: "Video Aéreo con Drone",
    servicio5_desc: "Tomas aéreas con equipo profesional de drone. Perspectivas imposibles para producciones, eventos y real estate.",

    contacto_email_label: "Email",
    contacto_whatsapp_label: "WhatsApp",
    contacto_ubicacion_label: "Ubicación",

    form_nombre_label: "Nombre",
    form_nombre_placeholder: "Tu nombre",
    form_email_label: "Email",
    form_email_placeholder: "tu@email.com",
    form_servicio_label: "Servicio",
    form_servicio_opt0: "Seleccioná un servicio",
    form_servicio_opt1: "Videoclip / Video Artístico",
    form_servicio_opt2: "Producción Cinematográfica",
    form_servicio_opt3: "Real Estate Visual",
    form_servicio_opt4: "Contenido Audiovisual",
    form_servicio_opt5: "Video Aéreo con Drone",
    form_mensaje_label: "Mensaje",
    form_mensaje_placeholder: "Contanos sobre tu proyecto...",
    form_btn_send: "Enviar",
    form_btn_sent: "Enviado",

    vhs_click_exit: "Click para salir",

    videography_title: "Videografía",
    photography_title: "Fotografía",
    my_work_label: "mi trabajo",

    cat_performers: "Artistas",
    cat_concerts: "Conciertos y Eventos",
    cat_people: "Personas",

    gallery_close_aria: "Cerrar galería",
    vcarousel_prev_aria: "Anterior",
    vcarousel_next_aria: "Siguiente",

    video_watch_youtube: "Ver en YouTube →",
    video_see_more: "Ver más →",
    video_cat_musicvideo: "Videoclip",

    vcat_institucionales: "Institucionales",
    vcat_cortos: "Cortos",
    vcat_musicales: "Musicales"
  },

  en: {
    meta_title: "Juan Pablo Montes — Filmmaker & Photographer",
    meta_description: "Juan Pablo Montes. Filmmaker and photographer based in San Juan, Argentina.",

    menu_aria: "Menu",
    role_subtitle: "Filmmaker / Photographer",

    nav_sobre_mi: "About",
    nav_servicios: "Services",
    nav_contacto: "Contact",

    sobre_mi_p1: "Trained at La Metro Film and Television School (Córdoba), I built my career as a filmmaker and photographer in Australia, and I'm now based in San Juan, Argentina.",
    sobre_mi_p2: "Throughout my career I've worked in different roles — direction, assistant direction, camera and post-production — which gives me a complete view of every project, from the idea to the final result.",
    sobre_mi_p3: "I create visual pieces with identity, sensitivity and purpose. I work closely with my clients throughout the whole creative process, turning ideas into stories that connect, with a cinematic eye.",
    founder_role: "Filmmaker · Photographer · Cinematographer.",

    servicio1_title: "Music Videos & Art Film",
    servicio1_desc: "I translate music into images. Art direction, visual storytelling and post-production in service of the artist.",
    servicio2_title: "Film Production",
    servicio2_desc: "Short films and fiction projects with an author's eye. From script to edit suite.",
    servicio3_title: "Real Estate Visual",
    servicio3_desc: "Photography and video for residential and commercial properties. Architectural composition with natural light.",
    servicio4_title: "Audiovisual Content",
    servicio4_desc: "Content production for brands, social media and digital platforms.",
    servicio5_title: "Aerial Drone Video",
    servicio5_desc: "Aerial footage with professional drone equipment. Impossible perspectives for productions, events and real estate.",

    contacto_email_label: "Email",
    contacto_whatsapp_label: "WhatsApp",
    contacto_ubicacion_label: "Location",

    form_nombre_label: "Name",
    form_nombre_placeholder: "Your name",
    form_email_label: "Email",
    form_email_placeholder: "you@email.com",
    form_servicio_label: "Service",
    form_servicio_opt0: "Select a service",
    form_servicio_opt1: "Music Video / Art Film",
    form_servicio_opt2: "Film Production",
    form_servicio_opt3: "Real Estate Visual",
    form_servicio_opt4: "Audiovisual Content",
    form_servicio_opt5: "Aerial Drone Video",
    form_mensaje_label: "Message",
    form_mensaje_placeholder: "Tell us about your project...",
    form_btn_send: "Send",
    form_btn_sent: "Sent",

    vhs_click_exit: "Click to exit",

    videography_title: "Videography",
    photography_title: "Photography",
    my_work_label: "my work",

    cat_performers: "Performers",
    cat_concerts: "Concerts & Events",
    cat_people: "People",

    gallery_close_aria: "Close gallery",
    vcarousel_prev_aria: "Previous",
    vcarousel_next_aria: "Next",

    video_watch_youtube: "Watch on YouTube →",
    video_see_more: "See more →",
    video_cat_musicvideo: "Music Video",

    vcat_institucionales: "Institutional",
    vcat_cortos: "Shorts",
    vcat_musicales: "Music Videos"
  }
};

window.DEFAULT_LANG = "es";
