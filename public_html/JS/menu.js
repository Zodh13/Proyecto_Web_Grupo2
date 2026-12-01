/* =====================================================================
   BINGO Y APUESTAS ROYAL - menu.js
   Curso: Taller de Programación Web - Tercera entrega
   Equipo: Guillen Perea, Joaquin Alejandro
           Cruz Gutierrez, Fabricio Daniel
           Vilca Puma, Carlos Daniel

   RÚBRICA - PUNTO (o): Barras de navegación, menús responsivos y
   ventanas flotantes (modales) con HTML y JavaScript.

   Este archivo se incrusta como archivo EXTERNO en todas las páginas:
       <script src="../JS/menu.js"></script>
   No usa Bootstrap ni ninguna librería: solo JavaScript nativo.
   ===================================================================== */

"use strict";

/* Objeto global del proyecto: expone las funciones de modales y
   ventanas flotantes para que los demás archivos .js las reutilicen. */
var Royal = window.Royal || {};

(function () {

    /* Constante: ancho (px) en el que el menú pasa a modo hamburguesa.
       Debe coincidir con el @media (max-width: 860px) del CSS. */
    const ANCHO_MOVIL = 860;

    /* -----------------------------------------------------------------
       PUNTO (o) - 1. MENÚ HAMBURGUESA RESPONSIVO CON JAVASCRIPT
       El botón agrega/quita la clase "menu-abierto" en el contenedor.
       ----------------------------------------------------------------- */
    function iniciarMenuHamburguesa() {
        const boton = document.getElementById("btn-menu");
        const menu = document.getElementById("menu-principal");
        if (!boton || !menu) {
            return; // páginas sin menú (frames, términos)
        }
        const contenedor = boton.parentElement;

        function abrirOCerrar(abrir) {
            contenedor.classList.toggle("menu-abierto", abrir);
            boton.setAttribute("aria-expanded", abrir ? "true" : "false");
            boton.querySelector(".texto-boton").textContent = abrir ? "CERRAR" : "MENÚ";
        }

        // Clic en el botón: alterna el estado actual
        boton.addEventListener("click", function () {
            abrirOCerrar(!contenedor.classList.contains("menu-abierto"));
        });

        // Al elegir un enlace en móvil, el menú se cierra solo
        menu.querySelectorAll("a").forEach(function (enlace) {
            enlace.addEventListener("click", function () {
                if (window.innerWidth <= ANCHO_MOVIL) {
                    abrirOCerrar(false);
                }
            });
        });

        // Clic fuera del menú: se cierra
        document.addEventListener("click", function (evento) {
            if (!contenedor.contains(evento.target)) {
                abrirOCerrar(false);
            }
        });

        // Tecla Escape: se cierra
        document.addEventListener("keydown", function (evento) {
            if (evento.key === "Escape") {
                abrirOCerrar(false);
            }
        });

        // Si se agranda la ventana a escritorio, se reinicia el estado
        window.addEventListener("resize", function () {
            if (window.innerWidth > ANCHO_MOVIL) {
                abrirOCerrar(false);
            }
        });
    }

    /* -----------------------------------------------------------------
       PUNTO (o) - 2. SUBMENÚS DESPLEGABLES EN MÓVIL
       Se crea con el DOM un botón ▼ junto a cada opción que tiene
       submenú; al tocarlo se abre solo ese submenú (acordeón).
       ----------------------------------------------------------------- */
    function iniciarSubmenusMoviles() {
        const items = document.querySelectorAll(".menu-navegacion > li");

        items.forEach(function (item) {
            const submenu = item.querySelector(".submenu");
            if (!submenu) {
                return;
            }
            const botonToggle = document.createElement("button");
            botonToggle.type = "button";
            botonToggle.className = "toggle-submenu";
            botonToggle.setAttribute("aria-label", "Mostrar submenú");
            botonToggle.innerHTML = "&#9660;";
            item.insertBefore(botonToggle, submenu);

            botonToggle.addEventListener("click", function (evento) {
                evento.stopPropagation();
                const yaAbierto = item.classList.contains("submenu-abierto");
                // Cierra los demás submenús (solo uno abierto a la vez)
                items.forEach(function (otro) {
                    otro.classList.remove("submenu-abierto");
                });
                if (!yaAbierto) {
                    item.classList.add("submenu-abierto");
                }
            });
        });
    }

    /* -----------------------------------------------------------------
       PUNTO (o) - 3. BARRA DE NAVEGACIÓN INTELIGENTE
       - Marca el enlace activo según la página actual (location).
       - Cambia el estilo de la barra al desplazarse (window.scrollY).
       - Muestra el botón "volver arriba" solo tras bajar 300 px.
       ----------------------------------------------------------------- */
    function iniciarBarraNavegacion() {
        const barra = document.querySelector("nav");
        const volverArriba = document.querySelector(".volver-arriba");
        const paginaActual = location.pathname.split("/").pop() || "index.html";

        // Enlace activo: se compara el nombre del archivo de cada enlace
        document.querySelectorAll(".submenu a").forEach(function (enlace) {
            const destino = enlace.getAttribute("href").split("/").pop();
            if (destino === paginaActual) {
                enlace.classList.add("activo");
            }
        });

        function alDesplazar() {
            const bajado = window.scrollY > 60;
            if (barra) {
                barra.classList.toggle("nav-compacta", bajado);
            }
            if (volverArriba) {
                volverArriba.classList.toggle("visible", window.scrollY > 300);
            }
        }
        window.addEventListener("scroll", alDesplazar);
        alDesplazar();

        // Desplazamiento suave al volver arriba
        if (volverArriba) {
            volverArriba.addEventListener("click", function (evento) {
                evento.preventDefault();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }
    }

    /* -----------------------------------------------------------------
       PUNTO (o) - 4. VENTANAS MODALES (creadas con el DOM)
       crearModal() arma la estructura completa con createElement,
       se cierra con la X, con Escape o haciendo clic en el fondo.
       ----------------------------------------------------------------- */
    let ultimoFoco = null;

    function crearModal(opciones) {
        // opciones = { id, titulo, icono, contenido, botones: [{texto, clase, accion}] }
        const fondo = document.createElement("div");
        fondo.className = "modal-fondo";
        fondo.id = opciones.id;
        fondo.setAttribute("aria-hidden", "true");

        const caja = document.createElement("div");
        caja.className = "modal";
        caja.setAttribute("role", "dialog");
        caja.setAttribute("aria-modal", "true");
        caja.setAttribute("aria-labelledby", opciones.id + "-titulo");

        const cabecera = document.createElement("div");
        cabecera.className = "modal-cabecera";
        const titulo = document.createElement("h3");
        titulo.id = opciones.id + "-titulo";
        if (opciones.icono) {
            const img = document.createElement("img");
            img.src = opciones.icono;
            img.alt = "";
            titulo.appendChild(img);
        }
        titulo.appendChild(document.createTextNode(opciones.titulo));
        const cerrar = document.createElement("button");
        cerrar.type = "button";
        cerrar.className = "modal-cerrar";
        cerrar.setAttribute("aria-label", "Cerrar ventana");
        cerrar.innerHTML = "&times;";
        cerrar.addEventListener("click", function () {
            cerrarModal(opciones.id);
        });
        cabecera.appendChild(titulo);
        cabecera.appendChild(cerrar);

        const cuerpo = document.createElement("div");
        cuerpo.className = "modal-cuerpo";
        if (typeof opciones.contenido === "string") {
            cuerpo.innerHTML = opciones.contenido;
        } else if (opciones.contenido) {
            cuerpo.appendChild(opciones.contenido);
        }

        caja.appendChild(cabecera);
        caja.appendChild(cuerpo);

        // Botones del pie (opcionales)
        if (opciones.botones && opciones.botones.length > 0) {
            const pie = document.createElement("div");
            pie.className = "modal-pie";
            opciones.botones.forEach(function (datos) {
                const b = document.createElement("button");
                b.type = "button";
                b.className = datos.clase || "boton";
                b.textContent = datos.texto;
                b.addEventListener("click", function () {
                    if (typeof datos.accion === "function") {
                        datos.accion();
                    } else {
                        cerrarModal(opciones.id);
                    }
                });
                pie.appendChild(b);
            });
            caja.appendChild(pie);
        }

        fondo.appendChild(caja);

        // Clic en el fondo oscuro (fuera de la caja): cierra
        fondo.addEventListener("click", function (evento) {
            if (evento.target === fondo && opciones.cerrable !== false) {
                cerrarModal(opciones.id);
            }
        });

        document.body.appendChild(fondo);
        return fondo;
    }

    function abrirModal(id) {
        const modal = document.getElementById(id);
        if (!modal) {
            return;
        }
        ultimoFoco = document.activeElement;
        modal.classList.add("abierto");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("sin-scroll");
        const enfocable = modal.querySelector("button, a, input, select");
        if (enfocable) {
            enfocable.focus();
        }
    }

    function cerrarModal(id) {
        const modal = document.getElementById(id);
        if (!modal) {
            return;
        }
        modal.classList.remove("abierto");
        modal.setAttribute("aria-hidden", "true");
        if (!document.querySelector(".modal-fondo.abierto")) {
            document.body.classList.remove("sin-scroll");
        }
        if (ultimoFoco) {
            ultimoFoco.focus();
        }
    }

    // Escape cierra el modal que esté abierto (si es cerrable)
    document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
            const abierto = document.querySelector(".modal-fondo.abierto:not([data-obligatorio])");
            if (abierto) {
                cerrarModal(abierto.id);
            }
        }
    });

    /* Cualquier elemento con data-abrir-modal="id" abre ese modal
       (forma declarativa desde el HTML). */
    document.addEventListener("click", function (evento) {
        const disparador = evento.target.closest("[data-abrir-modal]");
        if (disparador) {
            evento.preventDefault();
            abrirModal(disparador.getAttribute("data-abrir-modal"));
        }
    });

    /* -----------------------------------------------------------------
       PUNTO (o) - 5. VENTANA FLOTANTE ARRASTRABLE
       Panel que se puede mover con el mouse o el dedo (Pointer Events),
       minimizar y cerrar. La usa multimedia.js para el panel de
       personalización.
       ----------------------------------------------------------------- */
    function crearVentanaFlotante(opciones) {
        // opciones = { id, titulo, contenido (nodo) }
        const ventana = document.createElement("div");
        ventana.className = "ventana-flotante";
        ventana.id = opciones.id;
        ventana.setAttribute("role", "dialog");
        ventana.setAttribute("aria-label", opciones.titulo);

        const barra = document.createElement("div");
        barra.className = "ventana-barra";
        barra.innerHTML = "<span>&#10021; " + opciones.titulo + "</span>";

        const acciones = document.createElement("div");
        const minimizar = document.createElement("button");
        minimizar.type = "button";
        minimizar.title = "Minimizar";
        minimizar.innerHTML = "&minus;";
        const cerrar = document.createElement("button");
        cerrar.type = "button";
        cerrar.title = "Cerrar";
        cerrar.innerHTML = "&times;";
        acciones.appendChild(minimizar);
        acciones.appendChild(cerrar);
        barra.appendChild(acciones);

        const cuerpo = document.createElement("div");
        cuerpo.className = "ventana-cuerpo";
        cuerpo.appendChild(opciones.contenido);

        ventana.appendChild(barra);
        ventana.appendChild(cuerpo);
        document.body.appendChild(ventana);

        minimizar.addEventListener("click", function () {
            ventana.classList.toggle("minimizada");
        });
        cerrar.addEventListener("click", function () {
            ventana.classList.remove("abierta");
        });

        // Arrastre: se guarda la diferencia entre el puntero y la esquina
        let arrastrando = false;
        let difX = 0;
        let difY = 0;

        barra.addEventListener("pointerdown", function (evento) {
            if (evento.target.closest("button")) {
                return;
            }
            arrastrando = true;
            const rect = ventana.getBoundingClientRect();
            difX = evento.clientX - rect.left;
            difY = evento.clientY - rect.top;
            barra.setPointerCapture(evento.pointerId);
        });
        barra.addEventListener("pointermove", function (evento) {
            if (!arrastrando) {
                return;
            }
            // Se limita la posición para que no salga de la pantalla
            const maxX = window.innerWidth - ventana.offsetWidth;
            const maxY = window.innerHeight - 40;
            const x = Math.min(Math.max(0, evento.clientX - difX), maxX);
            const y = Math.min(Math.max(0, evento.clientY - difY), maxY);
            ventana.style.left = x + "px";
            ventana.style.top = y + "px";
            ventana.style.right = "auto";
            ventana.style.bottom = "auto";
        });
        barra.addEventListener("pointerup", function () {
            arrastrando = false;
        });

        return {
            elemento: ventana,
            abrir: function () { ventana.classList.add("abierta"); ventana.classList.remove("minimizada"); },
            alternar: function () { ventana.classList.toggle("abierta"); }
        };
    }

    /* Pequeño aviso temporal (toast) reutilizable */
    function notificar(texto) {
        let aviso = document.getElementById("aviso-royal");
        if (!aviso) {
            aviso = document.createElement("div");
            aviso.id = "aviso-royal";
            aviso.className = "aviso-flotante";
            aviso.setAttribute("role", "status");
            document.body.appendChild(aviso);
        }
        aviso.textContent = texto;
        aviso.classList.add("visible");
        clearTimeout(notificar.temporizador);
        notificar.temporizador = setTimeout(function () {
            aviso.classList.remove("visible");
        }, 2600);
    }

    /* -----------------------------------------------------------------
       PUNTO (o) - 6. MODALES DEL SITIO
       a) Verificación de edad (+18) al entrar por primera vez.
       b) Juego responsable: se abre al hacer clic en "+18".
       ----------------------------------------------------------------- */
    function iniciarModalesDelSitio() {
        // Si la página está dentro de los frames no se muestra el aviso
        const dentroDeFrame = window.top !== window.self;

        crearModal({
            id: "modal-responsable",
            titulo: "Juego responsable",
            icono: "../IMG/ICONOS/escudo.svg",
            contenido:
                "<ul class='lista-modal'>" +
                "<li>Juega por diversión, no para recuperar pérdidas.</li>" +
                "<li>Define un presupuesto y un tiempo máximo antes de empezar.</li>" +
                "<li>Toma descansos frecuentes.</li>" +
                "<li>Nunca apuestes dinero destinado a gastos esenciales.</li>" +
                "</ul>",
            botones: [{ texto: "Entendido", clase: "boton-dorado" }]
        });

        const etiquetaEdad = document.querySelector(".barra-superior .edad");
        if (etiquetaEdad) {
            etiquetaEdad.setAttribute("data-abrir-modal", "modal-responsable");
            etiquetaEdad.setAttribute("title", "Ver consejos de juego responsable");
            etiquetaEdad.classList.add("clicable");
        }

        // Verificación de edad: solo una vez por sesión del navegador
        let yaVerificado = false;
        try {
            yaVerificado = sessionStorage.getItem("royal-edad") === "si";
        } catch (e) {
            yaVerificado = false; // algunos navegadores bloquean el almacenamiento
        }

        if (!yaVerificado && !dentroDeFrame && document.getElementById("menu-principal")) {
            const modalEdad = crearModal({
                id: "modal-edad",
                titulo: "Bienvenido a Royal",
                icono: "../IMG/ICONOS/corona.svg",
                cerrable: false,
                contenido:
                    "<p class='edad-grande'>+18</p>" +
                    "<p>Este sitio ofrece bingo y apuestas deportivas. " +
                    "Para continuar confirma que eres mayor de edad.</p>",
                botones: [
                    {
                        texto: "Soy mayor de 18",
                        clase: "boton-dorado",
                        accion: function () {
                            try {
                                sessionStorage.setItem("royal-edad", "si");
                            } catch (e) { /* sin almacenamiento: no pasa nada */ }
                            cerrarModal("modal-edad");
                            notificar("¡Disfruta de Bingo y Apuestas Royal!");
                        }
                    },
                    {
                        texto: "Salir",
                        clase: "boton",
                        accion: function () {
                            modalEdad.querySelector(".modal-cuerpo").innerHTML =
                                "<p>Lo sentimos, debes ser mayor de edad para usar este sitio.</p>";
                        }
                    }
                ]
            });
            modalEdad.setAttribute("data-obligatorio", "si");
            abrirModal("modal-edad");
        }
    }

    // Se exponen las funciones para los otros archivos .js
    Royal.crearModal = crearModal;
    Royal.abrirModal = abrirModal;
    Royal.cerrarModal = cerrarModal;
    Royal.crearVentanaFlotante = crearVentanaFlotante;
    Royal.notificar = notificar;
    Royal.ANCHO_MOVIL = ANCHO_MOVIL;

    // Todo se inicia cuando el HTML terminó de cargarse
    document.addEventListener("DOMContentLoaded", function () {
        iniciarMenuHamburguesa();
        iniciarSubmenusMoviles();
        iniciarBarraNavegacion();
        iniciarModalesDelSitio();
    });
})();
