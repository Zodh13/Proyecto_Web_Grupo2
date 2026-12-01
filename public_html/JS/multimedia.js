/* =====================================================================
   BINGO Y APUESTAS ROYAL - multimedia.js
   Curso: Taller de Programación Web - Tercera entrega
   Equipo: Guillen Perea, Joaquin Alejandro
           Cruz Gutierrez, Fabricio Daniel
           Vilca Puma, Carlos Daniel

   RÚBRICA - PUNTO (k): Personalización integral con JavaScript:
   incrustación externa de tipografía (FONTS/), de archivos y de
   contenido multimedia (iconos, imágenes, videos).

   - Este mismo archivo es un ejemplo de incrustación externa: se enlaza
     con <script src="../JS/multimedia.js"></script> en cada página.
   - Todos los recursos (SVG, JPG, MP4, MP3) son archivos LOCALES del
     proyecto; no se usa ninguna ruta ni librería externa.
   Necesita menu.js cargado antes (usa Royal.crearModal, etc.).
   ===================================================================== */

"use strict";

(function () {

    /* -----------------------------------------------------------------
       CONSTANTES Y DATOS (arreglos de objetos con las rutas locales)
       ----------------------------------------------------------------- */
    const RUTA_IMG = "../IMG/";
    const RUTA_ICONOS = "../IMG/ICONOS/";
    const CLAVE_PREFERENCIAS = "royal-preferencias";

    // Temas de color: cada uno redefine variables CSS de :root
    const TEMAS = {
        royal:     { nombre: "Royal (dorado)", dorado: "#ffd700", brillo: "#fff0a5", neon: "#ff1a40", fondo: "#160a20", negro: "#05020a" },
        esmeralda: { nombre: "Esmeralda",      dorado: "#3ddc84", brillo: "#b8f5d0", neon: "#ffd700", fondo: "#06201a", negro: "#020a07" },
        rubi:      { nombre: "Rubí",           dorado: "#ff5470", brillo: "#ffc2cc", neon: "#ffd700", fondo: "#220812", negro: "#0a0205" },
        zafiro:    { nombre: "Zafiro",         dorado: "#5cc8ff", brillo: "#c9ecff", neon: "#ff1a40", fondo: "#0a1530", negro: "#02060f" }
    };

    // Iconos disponibles para el logo (archivos SVG locales)
    const ICONOS_LOGO = ["corona", "trofeo", "ficha", "dado", "carta", "bola-bingo"];

    // Imágenes del carrusel
    const IMAGENES = [
        { archivo: "MainImg.jpg",     titulo: "Salón principal" },
        { archivo: "Bingo.jpg",       titulo: "Sala de Bingo" },
        { archivo: "Deportes.jpg",    titulo: "Apuestas deportivas" },
        { archivo: "Carreras.jpg",    titulo: "Carreras virtuales" },
        { archivo: "Promociones.jpg", titulo: "Promociones" }
    ];

    // Todos los iconos SVG del proyecto (para la galería dinámica)
    const ICONOS = ["corona", "ficha", "dado", "carta", "bola-bingo", "balon", "caballo", "trofeo",
                    "regalo", "escudo", "galeria", "reclamo", "correo", "telefono", "ubicacion",
                    "usuario", "play", "favicon", "blog", "red-comunidad", "red-camara", "red-musica", "red-chat"];

    // Preferencias por defecto
    const PREFERENCIAS_INICIALES = { tema: "royal", letra: 100, animaciones: true, logo: "corona", tipografia: "royal" };

    /* -----------------------------------------------------------------
       PUNTO (k) - 0. INCRUSTACIÓN EXTERNA DE TIPOGRAFÍA CON JAVASCRIPT
       Las fuentes son archivos locales de la carpeta FONTS/. Se cargan
       con la API FontFace y se agregan a document.fonts. El usuario
       elige el estilo de letra en el panel de personalización.
       ----------------------------------------------------------------- */
    const RUTA_FUENTES = "../FONTS/";
    const ARCHIVOS_FUENTES = [
        { familia: "RoyalTexto", archivo: "Inter-Regular.woff", peso: "400" },
        { familia: "RoyalTexto", archivo: "Inter-Bold.woff", peso: "700" },
        { familia: "RoyalTitulo", archivo: "Pagella-Bold.woff", peso: "700" }
    ];
    const TIPOGRAFIAS = {
        royal: { nombre: "Royal (elegante)", texto: '"RoyalTexto", "Segoe UI", system-ui, sans-serif', titulo: '"RoyalTitulo", Georgia, serif' },
        moderna: { nombre: "Moderna", texto: '"RoyalTexto", "Segoe UI", system-ui, sans-serif', titulo: '"RoyalTexto", "Segoe UI", system-ui, sans-serif' },
        sistema: { nombre: "Sencilla", texto: '"Segoe UI", system-ui, Arial, sans-serif', titulo: 'Georgia, "Times New Roman", serif' }
    };
    let fuentesCargadas = 0;

    function cargarTipografias() {
        if (!("FontFace" in window) || !document.fonts) {
            return; // navegador antiguo: se usan las @font-face del CSS
        }
        ARCHIVOS_FUENTES.forEach(function (datos) {
            const fuente = new FontFace(datos.familia, "url(" + RUTA_FUENTES + datos.archivo + ")", { weight: datos.peso });
            fuente.load().then(function (cargada) {
                document.fonts.add(cargada);
                fuentesCargadas++;
                const estado = document.getElementById("estado-fuentes");
                if (estado) {
                    estado.textContent = "Fuentes cargadas: " + fuentesCargadas + " / " + ARCHIVOS_FUENTES.length;
                }
            }).catch(function () { /* si falla, quedan las fuentes de respaldo */ });
        });
    }

    /* -----------------------------------------------------------------
       PUNTO (k) - 1. PERSONALIZACIÓN INTEGRAL
       Tema de colores, tamaño de letra, animaciones, icono del logo
       (y favicon) y música de fondo. Se guarda en localStorage.
       ----------------------------------------------------------------- */
    function leerPreferencias() {
        try {
            const guardado = localStorage.getItem(CLAVE_PREFERENCIAS);
            if (guardado) {
                // Se combinan los valores iniciales con los guardados
                return Object.assign({}, PREFERENCIAS_INICIALES, JSON.parse(guardado));
            }
        } catch (e) { /* almacenamiento no disponible */ }
        return Object.assign({}, PREFERENCIAS_INICIALES);
    }

    function guardarPreferencias(preferencias) {
        try {
            localStorage.setItem(CLAVE_PREFERENCIAS, JSON.stringify(preferencias));
        } catch (e) { /* si falla, solo se pierde al recargar */ }
    }

    function aplicarPreferencias(preferencias) {
        const raiz = document.documentElement;
        const tema = TEMAS[preferencias.tema] || TEMAS.royal;

        // Variables CSS modificadas desde JavaScript
        raiz.style.setProperty("--dorado-texto", tema.dorado);
        raiz.style.setProperty("--dorado-brillo", tema.brillo);
        raiz.style.setProperty("--rojo-neon", tema.neon);
        raiz.style.setProperty("--bg-morado", tema.fondo);
        raiz.style.setProperty("--bg-negro-fondo", tema.negro);
        if (preferencias.tema === "royal") {
            raiz.style.removeProperty("--dorado-metal"); // se usa el degradado original
        } else {
            raiz.style.setProperty("--dorado-metal",
                "linear-gradient(135deg, " + tema.dorado + " 0%, " + tema.brillo + " 50%, " + tema.dorado + " 100%)");
        }
        raiz.setAttribute("data-tema", preferencias.tema);

        // Tipografía elegida: se cambian las variables de fuente del CSS
        const tipografia = TIPOGRAFIAS[preferencias.tipografia] || TIPOGRAFIAS.royal;
        raiz.style.setProperty("--fuente-texto", tipografia.texto);
        raiz.style.setProperty("--fuente-titulo", tipografia.titulo);

        // Tamaño de letra (porcentaje sobre el tamaño base)
        raiz.style.fontSize = preferencias.letra + "%";

        // Animaciones activadas / desactivadas
        document.body.classList.toggle("sin-animaciones", !preferencias.animaciones);

        // Icono del logo en cabecera y pie, y favicon de la pestaña
        const rutaLogo = RUTA_ICONOS + preferencias.logo + ".svg";
        document.querySelectorAll(".logo, .pie-marca img").forEach(function (img) {
            img.src = rutaLogo;
        });
        const favicon = document.querySelector("link[rel='icon']");
        if (favicon && preferencias.logo !== "corona") {
            favicon.href = rutaLogo;
        }
    }

    function crearPanelPersonalizacion(preferencias) {
        const contenido = document.createElement("div");
        contenido.className = "panel-personalizar";

        // --- Selector de tema: un botón por cada tema (for...in) ---
        let htmlTemas = "";
        for (const clave in TEMAS) {
            htmlTemas += "<button type='button' class='muestra-tema' data-tema='" + clave + "'" +
                " style='--muestra:" + TEMAS[clave].dorado + ";--muestra-fondo:" + TEMAS[clave].fondo + "'" +
                " title='" + TEMAS[clave].nombre + "'><span></span>" + TEMAS[clave].nombre + "</button>";
        }

        // --- Selector de icono del logo ---
        let htmlLogos = "";
        ICONOS_LOGO.forEach(function (nombre) {
            htmlLogos += "<button type='button' class='opcion-logo' data-logo='" + nombre + "' title='" + nombre + "'>" +
                "<img src='" + RUTA_ICONOS + nombre + ".svg' alt='" + nombre + "'></button>";
        });

        // --- Selector de tipografía (for...in sobre el objeto TIPOGRAFIAS) ---
        let htmlFuentes = "";
        for (const clave in TIPOGRAFIAS) {
            htmlFuentes += "<option value='" + clave + "'" + (clave === preferencias.tipografia ? " selected" : "") + ">" +
                TIPOGRAFIAS[clave].nombre + "</option>";
        }

        contenido.innerHTML =
            "<h4>Tema de color</h4><div class='grupo-temas'>" + htmlTemas + "</div>" +
            "<h4>Icono del logo</h4><div class='grupo-logos'>" + htmlLogos + "</div>" +
            "<h4>Tipografía</h4><select id='control-tipografia' class='selector-tipografia'>" + htmlFuentes + "</select>" +
            "<h4>Tamaño de letra: <output id='valor-letra'>" + preferencias.letra + "%</output></h4>" +
            "<input type='range' id='control-letra' min='85' max='125' step='5' value='" + preferencias.letra + "'>" +
            "<label class='interruptor'><input type='checkbox' id='control-animaciones'" +
            (preferencias.animaciones ? " checked" : "") + "> Animaciones</label>" +
            "<h4>Música de fondo</h4>" +
            "<div class='fila-musica'><button type='button' class='boton' id='control-musica'>&#9654; Reproducir</button>" +
            "<input type='range' id='control-volumen' min='0' max='1' step='0.05' value='0.5' aria-label='Volumen'></div>" +
            "<button type='button' class='boton boton-restablecer' id='control-restablecer'>Restablecer</button>";

        const ventana = Royal.crearVentanaFlotante({
            id: "ventana-personalizar",
            titulo: "Personalizar Royal",
            contenido: contenido
        });

        // Marca visualmente las opciones elegidas
        function marcarSeleccion() {
            contenido.querySelectorAll(".muestra-tema").forEach(function (b) {
                b.classList.toggle("elegido", b.dataset.tema === preferencias.tema);
            });
            contenido.querySelectorAll(".opcion-logo").forEach(function (b) {
                b.classList.toggle("elegido", b.dataset.logo === preferencias.logo);
            });
        }
        marcarSeleccion();

        function actualizar() {
            aplicarPreferencias(preferencias);
            guardarPreferencias(preferencias);
            marcarSeleccion();
        }

        // Delegación de eventos para temas y logos
        contenido.addEventListener("click", function (evento) {
            const botonTema = evento.target.closest(".muestra-tema");
            const botonLogo = evento.target.closest(".opcion-logo");
            if (botonTema) {
                preferencias.tema = botonTema.dataset.tema;
                actualizar();
                Royal.notificar("Tema " + TEMAS[preferencias.tema].nombre + " aplicado");
            } else if (botonLogo) {
                preferencias.logo = botonLogo.dataset.logo;
                actualizar();
            }
        });

        const controlLetra = contenido.querySelector("#control-letra");
        controlLetra.addEventListener("input", function () {
            preferencias.letra = Number(controlLetra.value);
            contenido.querySelector("#valor-letra").textContent = preferencias.letra + "%";
            actualizar();
        });

        const controlTipografia = contenido.querySelector("#control-tipografia");
        controlTipografia.addEventListener("change", function () {
            preferencias.tipografia = controlTipografia.value;
            actualizar();
            Royal.notificar("Tipografía: " + TIPOGRAFIAS[preferencias.tipografia].nombre);
        });

        contenido.querySelector("#control-animaciones").addEventListener("change", function (evento) {
            preferencias.animaciones = evento.target.checked;
            actualizar();
        });

        // Música: controla el <audio> flotante que ya existe en la página
        const audio = document.querySelector(".audio-flotante-fijo audio");
        const botonMusica = contenido.querySelector("#control-musica");
        const controlVolumen = contenido.querySelector("#control-volumen");
        if (audio) {
            audio.volume = Number(controlVolumen.value);
            botonMusica.addEventListener("click", function () {
                if (audio.paused) {
                    audio.play().catch(function () {
                        Royal.notificar("El navegador bloqueó la reproducción automática");
                    });
                } else {
                    audio.pause();
                }
            });
            audio.addEventListener("play", function () { botonMusica.innerHTML = "&#10074;&#10074; Pausar"; });
            audio.addEventListener("pause", function () { botonMusica.innerHTML = "&#9654; Reproducir"; });
            controlVolumen.addEventListener("input", function () {
                audio.volume = Number(controlVolumen.value);
            });
        } else {
            botonMusica.disabled = true;
            controlVolumen.disabled = true;
        }

        contenido.querySelector("#control-restablecer").addEventListener("click", function () {
            Object.assign(preferencias, PREFERENCIAS_INICIALES);
            controlLetra.value = preferencias.letra;
            controlTipografia.value = preferencias.tipografia;
            contenido.querySelector("#valor-letra").textContent = preferencias.letra + "%";
            contenido.querySelector("#control-animaciones").checked = true;
            const favicon = document.querySelector("link[rel='icon']");
            if (favicon) {
                favicon.href = RUTA_ICONOS + "favicon.svg";
            }
            actualizar();
            Royal.notificar("Preferencias restablecidas");
        });

        // Botón flotante que abre/cierra la ventana
        const botonFlotante = document.createElement("button");
        botonFlotante.type = "button";
        botonFlotante.className = "boton-personalizar";
        botonFlotante.title = "Personalizar el sitio";
        botonFlotante.setAttribute("aria-label", "Personalizar el sitio");
        botonFlotante.innerHTML = "&#9881;";
        botonFlotante.addEventListener("click", ventana.alternar);
        document.body.appendChild(botonFlotante);
    }

    /* -----------------------------------------------------------------
       PUNTO (k) - 2. VISOR DE IMÁGENES (lightbox) para .galeria
       Reutiliza el modal de menu.js; flechas del teclado para navegar.
       ----------------------------------------------------------------- */
    function iniciarVisorGaleria() {
        const imagenes = Array.prototype.slice.call(document.querySelectorAll(".galeria img"));
        if (imagenes.length === 0) {
            return;
        }
        let indice = 0;

        const contenido = document.createElement("figure");
        contenido.className = "visor";
        contenido.innerHTML =
            "<button type='button' class='visor-flecha anterior' aria-label='Anterior'>&#10094;</button>" +
            "<img alt=''>" +
            "<button type='button' class='visor-flecha siguiente' aria-label='Siguiente'>&#10095;</button>" +
            "<figcaption></figcaption>";

        Royal.crearModal({ id: "modal-visor", titulo: "Galería Royal", icono: RUTA_ICONOS + "galeria.svg", contenido: contenido });

        const imgGrande = contenido.querySelector("img");
        const leyenda = contenido.querySelector("figcaption");

        function mostrar(nuevoIndice) {
            // Operador módulo para dar la vuelta al llegar al final o al inicio
            indice = (nuevoIndice + imagenes.length) % imagenes.length;
            imgGrande.src = imagenes[indice].src;
            imgGrande.alt = imagenes[indice].alt;
            leyenda.textContent = (indice + 1) + " / " + imagenes.length + " — " + imagenes[indice].alt;
        }

        imagenes.forEach(function (img, posicion) {
            img.classList.add("ampliable");
            img.setAttribute("tabindex", "0");
            img.addEventListener("click", function () {
                mostrar(posicion);
                Royal.abrirModal("modal-visor");
            });
            img.addEventListener("keydown", function (evento) {
                if (evento.key === "Enter") {
                    mostrar(posicion);
                    Royal.abrirModal("modal-visor");
                }
            });
        });

        contenido.querySelector(".anterior").addEventListener("click", function () { mostrar(indice - 1); });
        contenido.querySelector(".siguiente").addEventListener("click", function () { mostrar(indice + 1); });

        document.addEventListener("keydown", function (evento) {
            if (!document.getElementById("modal-visor").classList.contains("abierto")) {
                return;
            }
            if (evento.key === "ArrowLeft") {
                mostrar(indice - 1);
            } else if (evento.key === "ArrowRight") {
                mostrar(indice + 1);
            }
        });
    }

    /* -----------------------------------------------------------------
       PUNTO (k) - 3. REPRODUCTOR DE VIDEO PERSONALIZADO
       A cada <video class="video-royal"> se le quitan los controles
       nativos y se le crea una barra propia con el DOM.
       ----------------------------------------------------------------- */
    function formatoTiempo(segundos) {
        if (!isFinite(segundos)) {
            return "0:00";
        }
        const min = Math.floor(segundos / 60);
        const seg = Math.floor(segundos % 60);
        return min + ":" + (seg < 10 ? "0" : "") + seg;
    }

    function crearControlesVideo(video) {
        video.controls = false; // sin JavaScript seguirían los nativos

        const envoltura = document.createElement("div");
        envoltura.className = "video-envoltura";
        video.parentNode.insertBefore(envoltura, video);
        envoltura.appendChild(video);

        const barra = document.createElement("div");
        barra.className = "video-controles";
        barra.innerHTML =
            "<button type='button' data-v='play' title='Reproducir / pausar'>&#9654;</button>" +
            "<button type='button' data-v='menos' title='Retroceder 10 s'>&#8634; 10</button>" +
            "<button type='button' data-v='mas' title='Adelantar 10 s'>10 &#8635;</button>" +
            "<input type='range' class='video-progreso' min='0' max='100' step='0.1' value='0' aria-label='Progreso'>" +
            "<span class='video-tiempo'>0:00 / 0:00</span>" +
            "<button type='button' data-v='mute' title='Silenciar'>&#128266;</button>" +
            "<input type='range' class='video-volumen' min='0' max='1' step='0.05' value='1' aria-label='Volumen'>" +
            "<select class='video-velocidad' aria-label='Velocidad'>" +
            "<option value='0.5'>0.5x</option><option value='1' selected>1x</option>" +
            "<option value='1.5'>1.5x</option><option value='2'>2x</option></select>" +
            "<button type='button' data-v='pantalla' title='Pantalla completa'>&#9974;</button>";
        envoltura.appendChild(barra);

        const botonPlay = barra.querySelector("[data-v='play']");
        const botonMute = barra.querySelector("[data-v='mute']");
        const progreso = barra.querySelector(".video-progreso");
        const tiempo = barra.querySelector(".video-tiempo");
        const volumen = barra.querySelector(".video-volumen");
        const velocidad = barra.querySelector(".video-velocidad");

        function alternarReproduccion() {
            if (video.paused) {
                video.play();
            } else {
                video.pause();
            }
        }

        barra.addEventListener("click", function (evento) {
            const boton = evento.target.closest("button");
            if (!boton) {
                return;
            }
            switch (boton.dataset.v) {
                case "play":
                    alternarReproduccion();
                    break;
                case "menos":
                    video.currentTime = Math.max(0, video.currentTime - 10);
                    break;
                case "mas":
                    video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
                    break;
                case "mute":
                    video.muted = !video.muted;
                    break;
                case "pantalla":
                    if (document.fullscreenElement) {
                        document.exitFullscreen();
                    } else if (envoltura.requestFullscreen) {
                        envoltura.requestFullscreen();
                    }
                    break;
                default:
                    break;
            }
        });

        video.addEventListener("click", alternarReproduccion);
        video.addEventListener("play", function () { botonPlay.innerHTML = "&#10074;&#10074;"; });
        video.addEventListener("pause", function () { botonPlay.innerHTML = "&#9654;"; });
        video.addEventListener("volumechange", function () {
            botonMute.innerHTML = (video.muted || video.volume === 0) ? "&#128263;" : "&#128266;";
        });

        function actualizarTiempo() {
            const porcentaje = video.duration ? (video.currentTime / video.duration) * 100 : 0;
            progreso.value = porcentaje;
            progreso.style.setProperty("--avance", porcentaje + "%");
            tiempo.textContent = formatoTiempo(video.currentTime) + " / " + formatoTiempo(video.duration);
        }
        video.addEventListener("timeupdate", actualizarTiempo);
        video.addEventListener("loadedmetadata", actualizarTiempo);

        progreso.addEventListener("input", function () {
            if (video.duration) {
                video.currentTime = (progreso.value / 100) * video.duration;
            }
        });
        volumen.addEventListener("input", function () {
            video.volume = Number(volumen.value);
            video.muted = video.volume === 0;
        });
        velocidad.addEventListener("change", function () {
            video.playbackRate = Number(velocidad.value);
        });
    }

    function iniciarVideos() {
        document.querySelectorAll("video.video-royal").forEach(crearControlesVideo);
    }

    /* -----------------------------------------------------------------
       PUNTO (k) - 4. CARRUSEL DE IMÁGENES (galeria.html)
       Las <img> se crean desde el arreglo IMAGENES; avance automático
       con setInterval que se pausa al pasar el mouse.
       ----------------------------------------------------------------- */
    function iniciarCarrusel() {
        const carrusel = document.getElementById("carrusel");
        if (!carrusel) {
            return;
        }
        const pista = document.createElement("div");
        pista.className = "carrusel-pista";
        const puntos = document.createElement("div");
        puntos.className = "carrusel-puntos";

        IMAGENES.forEach(function (dato, i) {
            const figura = document.createElement("figure");
            const img = document.createElement("img");
            img.src = RUTA_IMG + dato.archivo;    // archivo local incrustado
            img.alt = dato.titulo;
            img.loading = "lazy";
            const leyenda = document.createElement("figcaption");
            leyenda.textContent = dato.titulo;
            figura.appendChild(img);
            figura.appendChild(leyenda);
            pista.appendChild(figura);

            const punto = document.createElement("button");
            punto.type = "button";
            punto.setAttribute("aria-label", "Ver " + dato.titulo);
            punto.addEventListener("click", function () { irA(i); reiniciar(); });
            puntos.appendChild(punto);
        });

        const anterior = document.createElement("button");
        anterior.type = "button";
        anterior.className = "carrusel-flecha anterior";
        anterior.innerHTML = "&#10094;";
        anterior.setAttribute("aria-label", "Anterior");
        const siguiente = document.createElement("button");
        siguiente.type = "button";
        siguiente.className = "carrusel-flecha siguiente";
        siguiente.innerHTML = "&#10095;";
        siguiente.setAttribute("aria-label", "Siguiente");

        carrusel.appendChild(pista);
        carrusel.appendChild(anterior);
        carrusel.appendChild(siguiente);
        carrusel.appendChild(puntos);

        let actual = 0;
        let temporizador = null;

        function irA(n) {
            actual = (n + IMAGENES.length) % IMAGENES.length;
            pista.style.transform = "translateX(" + (-actual * 100) + "%)";
            Array.prototype.forEach.call(puntos.children, function (p, i) {
                p.classList.toggle("activo", i === actual);
            });
        }
        function reiniciar() {
            clearInterval(temporizador);
            temporizador = setInterval(function () { irA(actual + 1); }, 4000);
        }

        anterior.addEventListener("click", function () { irA(actual - 1); reiniciar(); });
        siguiente.addEventListener("click", function () { irA(actual + 1); reiniciar(); });
        carrusel.addEventListener("mouseenter", function () { clearInterval(temporizador); });
        carrusel.addEventListener("mouseleave", reiniciar);

        irA(0);
        reiniciar();
    }

    /* -----------------------------------------------------------------
       PUNTO (k) - 5. INCRUSTACIÓN DINÁMICA DE ARCHIVOS (galeria.html)
       Botones que crean <video>, <audio> e <img> con createElement
       apuntando a los archivos locales de VIDEO/, AUDIO/ e IMG/.
       ----------------------------------------------------------------- */
    function iniciarIncrustacion() {
        const zona = document.getElementById("zona-incrustada");
        if (!zona) {
            return;
        }

        function limpiarZona(texto) {
            zona.innerHTML = "";
            const ruta = document.createElement("p");
            ruta.className = "ruta-archivo";
            ruta.textContent = "Ahora en pantalla: " + texto;
            zona.appendChild(ruta);
        }

        const acciones = {
            video: function () {
                limpiarZona("Gran Premio Royal (video)");
                const video = document.createElement("video");
                video.src = "../VIDEO/carreras_promo.mp4";
                video.poster = RUTA_IMG + "Carreras.jpg";
                video.className = "video-royal";
                video.preload = "metadata";
                video.muted = true;
                zona.insertBefore(video, zona.firstChild);
                crearControlesVideo(video); // también recibe controles propios
            },
            audio: function () {
                limpiarZona("Tema Royal (música)");
                const audio = document.createElement("audio");
                audio.src = "../AUDIO/casino_theme1.mp3";
                audio.controls = true;
                audio.className = "audio-royal";
                zona.insertBefore(audio, zona.firstChild);
            },
            imagen: function () {
                // Imagen al azar del arreglo (Math.random)
                const dato = IMAGENES[Math.floor(Math.random() * IMAGENES.length)];
                limpiarZona(dato.titulo);
                const img = document.createElement("img");
                img.src = RUTA_IMG + dato.archivo;
                img.alt = dato.titulo;
                img.className = "imagen-incrustada";
                zona.insertBefore(img, zona.firstChild);
            },
            quitar: function () {
                zona.innerHTML = "<p class='ruta-archivo'>Elige una opción para empezar.</p>";
            }
        };

        document.querySelectorAll("[data-incrustar]").forEach(function (boton) {
            boton.addEventListener("click", function () {
                acciones[boton.dataset.incrustar]();
            });
        });
    }

    /* -----------------------------------------------------------------
       PUNTO (k) - 6. GALERÍA DE ICONOS GENERADA (galeria.html)
       Se crean desde el arreglo ICONOS, con un buscador que filtra.
       ----------------------------------------------------------------- */
    function iniciarIconosDinamicos() {
        const contenedor = document.getElementById("iconos-dinamicos");
        const buscador = document.getElementById("buscar-icono");
        const vista = document.getElementById("vista-icono");
        if (!contenedor) {
            return;
        }

        function dibujar(filtro) {
            contenedor.innerHTML = "";
            const texto = filtro.trim().toLowerCase();
            const encontrados = ICONOS.filter(function (nombre) {
                return nombre.indexOf(texto) > -1;
            });
            encontrados.forEach(function (nombre) {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "icono-item";
                item.innerHTML = "<img src='" + RUTA_ICONOS + nombre + ".svg' alt=''>" + nombre;
                item.addEventListener("click", function () {
                    vista.innerHTML = "<img src='" + RUTA_ICONOS + nombre + ".svg' alt='" + nombre + "'>" +
                        "<p>" + nombre.replace(/-/g, " ") + "</p>";
                });
                contenedor.appendChild(item);
            });
            if (encontrados.length === 0) {
                contenedor.innerHTML = "<p>No hay símbolos con «" + texto.replace(/</g, "") + "».</p>";
            }
            const contador = document.getElementById("contador-iconos");
            if (contador) {
                contador.textContent = encontrados.length + " de " + ICONOS.length + " símbolos";
            }
        }

        buscador.addEventListener("input", function () {
            dibujar(buscador.value);
        });
        dibujar("");
    }

    /* -----------------------------------------------------------------
       INICIO
       Las preferencias se aplican en cuanto existe el <body>, para que
       la página no "parpadee" con el tema anterior.
       ----------------------------------------------------------------- */
    document.addEventListener("DOMContentLoaded", function () {
        cargarTipografias();
        const preferencias = leerPreferencias();
        aplicarPreferencias(preferencias);

        // El panel no se muestra dentro de los frames ni en páginas sin menú
        if (window.top === window.self && document.getElementById("menu-principal")) {
            crearPanelPersonalizacion(preferencias);
        }
        iniciarVisorGaleria();
        iniciarVideos();
        iniciarCarrusel();
        iniciarIncrustacion();
        iniciarIconosDinamicos();
    });
})();
