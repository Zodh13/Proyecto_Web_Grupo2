/* =====================================================================
   BINGO Y APUESTAS ROYAL - navegacion.js
   Curso: Taller de Programación Web - Tercera entrega
   Equipo: Guillen Perea, Joaquin Alejandro
           Cruz Gutierrez, Fabricio Daniel
           Vilca Puma, Carlos Daniel

   RÚBRICA - PUNTO (n): DOM y propiedades de navegación
   (window, location, history, navigator, screen).

   - En TODAS las páginas: botón "Atrás" en las migas de pan (history),
     título dinámico al cambiar de pestaña (document / window), aviso de
     conexión (navigator.onLine) y año automático en el pie (DOM).
   - En Main/navegador.html: panel completo con las propiedades de cada
     objeto, actualizadas en vivo, y botones que usan sus métodos.
   ===================================================================== */

"use strict";

(function () {

    /* -----------------------------------------------------------------
       PUNTO (n) - UTILIDAD DOM: llena un <tbody> con filas
       filas = [[propiedad, valor, descripción], ...]
       ----------------------------------------------------------------- */
    function llenarTabla(idTbody, filas) {
        const cuerpo = document.getElementById(idTbody);
        if (!cuerpo) {
            return;
        }
        cuerpo.innerHTML = ""; // se limpia antes de volver a dibujar
        filas.forEach(function (fila) {
            const tr = document.createElement("tr");
            fila.forEach(function (dato, posicion) {
                const td = document.createElement("td");
                if (posicion === 0) {
                    const code = document.createElement("code");
                    code.textContent = dato;
                    td.appendChild(code);
                } else {
                    // textContent evita insertar HTML no deseado
                    td.textContent = (dato === "" || dato === undefined || dato === null) ? "(vacío)" : String(dato);
                }
                tr.appendChild(td);
            });
            cuerpo.appendChild(tr);
        });
    }

    /* -----------------------------------------------------------------
       PUNTO (n) - FUNCIONES GLOBALES (en todas las páginas)
       ----------------------------------------------------------------- */
    function iniciarFuncionesGlobales() {

        // DOM: año actual en el pie de página
        const pie = document.querySelector(".pie-inferior p");
        if (pie) {
            pie.innerHTML = pie.innerHTML.replace(/\d{4}/, String(new Date().getFullYear()));
        }

        // history: botón "Atrás" dentro de las migas de pan
        const migas = document.querySelector(".migas");
        if (migas && window.history.length > 1) {
            const atras = document.createElement("button");
            atras.type = "button";
            atras.className = "boton-atras";
            atras.innerHTML = "&#8592; Atrás";
            atras.title = "Volver a la página anterior (history.back)";
            atras.addEventListener("click", function () {
                window.history.back();
            });
            migas.insertBefore(atras, migas.firstChild);
        }

        // document + window: el título cambia cuando el usuario se va
        const tituloOriginal = document.title;
        document.addEventListener("visibilitychange", function () {
            document.title = document.hidden ? "¡Vuelve a Royal! ♛" : tituloOriginal;
        });

        // navigator.onLine: avisa si se pierde o recupera la conexión
        window.addEventListener("offline", function () {
            if (window.Royal && Royal.notificar) {
                Royal.notificar("Sin conexión a internet (navigator.onLine = false)");
            }
        });
        window.addEventListener("online", function () {
            if (window.Royal && Royal.notificar) {
                Royal.notificar("Conexión recuperada (navigator.onLine = true)");
            }
        });
    }

    /* -----------------------------------------------------------------
       PUNTO (n) - DETECCIÓN DEL NAVEGADOR (navigator.userAgent)
       Decisiones else-if: el orden importa porque Edge y Opera también
       contienen la palabra "Chrome" en su userAgent.
       ----------------------------------------------------------------- */
    function detectarNavegador() {
        const ua = navigator.userAgent;
        if (ua.indexOf("Edg/") > -1) {
            return "Microsoft Edge";
        } else if (ua.indexOf("OPR/") > -1) {
            return "Opera";
        } else if (ua.indexOf("Firefox/") > -1) {
            return "Mozilla Firefox";
        } else if (ua.indexOf("Chrome/") > -1) {
            return "Google Chrome";
        } else if (ua.indexOf("Safari/") > -1) {
            return "Safari";
        }
        return "Desconocido";
    }

    /* PUNTO (n) - Tipo de dispositivo según screen.width */
    function tipoDispositivo() {
        const ancho = screen.width;
        if (ancho < 600) {
            return "Móvil";
        } else if (ancho < 1024) {
            return "Tablet";
        }
        return "Computadora";
    }

    /* -----------------------------------------------------------------
       PUNTO (n) - PANEL DE Main/soporte.html
       ----------------------------------------------------------------- */
    const siNo = function (valor) { return valor ? "Sí" : "No"; };

    function dibujarWindow() {
        llenarTabla("tabla-window", [
            ["Ancho visible", window.innerWidth + " px", "Espacio disponible para ver el sitio"],
            ["Alto visible", window.innerHeight + " px", "Alto del área de la página"],
            ["Ancho total", window.outerWidth + " px", "Incluye bordes de la ventana"],
            ["Alto total", window.outerHeight + " px", "Incluye barras del navegador"],
            ["Desplazamiento", Math.round(window.scrollY) + " px", "Cuánto has bajado en la página"],
            ["Nitidez de pantalla", window.devicePixelRatio + "x", "Mayor valor = imágenes más nítidas"],
            ["Vista completa", siNo(window.top === window.self), "\"No\" si ves el sitio dentro de un marco"]
        ]);
    }

    function dibujarLocation() {
        const segura = location.protocol === "https:" ? "Segura (https)" : (location.protocol === "file:" ? "Archivo local" : "Normal (http)");
        llenarTabla("tabla-location", [
            ["Dirección completa", location.href, "Enlace de esta página"],
            ["Tipo de conexión", segura, "Las conexiones https protegen tus datos"],
            ["Servidor", location.host || "Este equipo", "Dónde está alojado el sitio"],
            ["Página", location.pathname.split("/").pop(), "Sección del sitio que estás viendo"],
            ["Código de atención", location.search || "Ninguno", "Se genera con el botón de abajo"],
            ["Sección", location.hash || "Inicio de la página", "Parte de la página a la que saltaste"]
        ]);
    }

    function dibujarHistory() {
        llenarTabla("tabla-history", [
            ["Páginas visitadas", history.length, "En esta pestaña del navegador"],
            ["Pasos guardados", history.state ? history.state.paso : 0, "Se guardan sin recargar la página"],
            ["Recordar posición", history.scrollRestoration === "auto" ? "Sí" : "No", "Al volver, regresas al mismo punto"]
        ]);
    }

    function dibujarNavigator() {
        const idiomas = navigator.languages ? navigator.languages.join(", ") : navigator.language;
        llenarTabla("tabla-navigator", [
            ["Navegador", detectarNavegador(), "Recomendados: Chrome, Edge, Firefox o Safari"],
            ["Idioma", navigator.language, "Idioma principal de tu navegador"],
            ["Idiomas preferidos", idiomas, "En orden de preferencia"],
            ["Sistema", navigator.platform || "No disponible", "Sistema operativo de tu equipo"],
            ["Cookies", navigator.cookieEnabled ? "Activadas" : "Desactivadas", "Necesarias para recordar tus preferencias"],
            ["Internet", navigator.onLine ? "Conectado" : "Sin conexión", "Necesario para jugar en vivo"],
            ["Procesador", (navigator.hardwareConcurrency || "?") + " núcleos", "Más núcleos = juego más fluido"],
            ["Pantalla táctil", navigator.maxTouchPoints > 0 ? "Sí" : "No", "Para jugar con el dedo"]
        ]);
    }

    function dibujarScreen() {
        const orientacion = (screen.orientation && screen.orientation.type) ? screen.orientation.type : "";
        const textoOrientacion = orientacion.indexOf("portrait") === 0 ? "Vertical" : (orientacion ? "Horizontal" : "No disponible");
        llenarTabla("tabla-screen", [
            ["Resolución", screen.width + " × " + screen.height + " px", "Tamaño total de tu pantalla"],
            ["Área disponible", screen.availWidth + " × " + screen.availHeight + " px", "Sin contar la barra de tareas"],
            ["Colores", screen.colorDepth + " bits", "24 bits o más muestran todos los colores"],
            ["Orientación", textoOrientacion, "Cómo sostienes la pantalla"],
            ["Tipo de dispositivo", tipoDispositivo(), "Según el ancho de tu pantalla"]
        ]);

        // Dibujo proporcional: la ventana dentro de la pantalla
        const marco = document.getElementById("dibujo-pantalla");
        const caja = document.getElementById("dibujo-ventana");
        if (marco && caja) {
            const porcAncho = Math.min(100, (window.outerWidth / screen.width) * 100);
            const porcAlto = Math.min(100, (window.outerHeight / screen.height) * 100);
            caja.style.width = porcAncho + "%";
            caja.style.height = porcAlto + "%";
            caja.textContent = "Ventana " + window.innerWidth + "×" + window.innerHeight;
            marco.setAttribute("data-medida", "Pantalla " + screen.width + "×" + screen.height);
        }
    }

    // Veredicto de compatibilidad: revisa cada requisito con decisiones
    function dibujarVeredicto() {
        const caja = document.getElementById("veredicto-soporte");
        if (!caja) {
            return;
        }
        const requisitos = [
            ["Conexión a internet", navigator.onLine],
            ["Cookies activadas", navigator.cookieEnabled],
            ["Pantalla de 320 px o más", window.innerWidth >= 320],
            ["Navegador compatible", detectarNavegador() !== "Desconocido"]
        ];
        let cumplidos = 0;
        let lista = "";
        requisitos.forEach(function (r) {
            if (r[1]) {
                cumplidos++;
            }
            lista += "<li class='" + (r[1] ? "ok" : "falla") + "'>" + (r[1] ? "&#10004; " : "&#10008; ") + r[0] + "</li>";
        });
        const listo = cumplidos === requisitos.length;
        caja.innerHTML = "<p class='veredicto-titulo " + (listo ? "ok" : "falla") + "'>" +
            (listo ? "¡Todo listo! Tu dispositivo es compatible con Royal." : "Revisa los puntos marcados en rojo.") +
            "</p><ul class='lista-requisitos'>" + lista + "</ul>";
    }

    function dibujarTodo() {
        dibujarVeredicto();
        dibujarWindow();
        dibujarLocation();
        dibujarHistory();
        dibujarNavigator();
        dibujarScreen();
    }

    function iniciarPanelNavegacion() {
        if (!document.getElementById("panel-navegacion")) {
            return; // solo existe en Main/soporte.html
        }
        dibujarTodo();

        // window: eventos que actualizan los datos en vivo
        window.addEventListener("resize", function () {
            dibujarWindow();
            dibujarScreen();
        });
        window.addEventListener("scroll", dibujarWindow);
        window.addEventListener("hashchange", function () {
            dibujarLocation();
            Royal.notificar("Te llevamos a la sección elegida");
        });
        window.addEventListener("popstate", function () {
            dibujarHistory();
            dibujarLocation();
        });
        window.addEventListener("online", dibujarTodo);
        window.addEventListener("offline", dibujarTodo);

        let emergente = null; // referencia a la ventana abierta con window.open
        let contadorPasos = 0;

        // Tabla de acciones: cada botón tiene data-accion="..."
        const acciones = {
            // ---- window ----
            "abrir-emergente": function () {
                emergente = window.open("../Main/terminos.html", "terminosRoyal", "width=520,height=620");
                if (!emergente) {
                    Royal.notificar("Tu navegador bloqueó la ventana nueva");
                }
            },
            "cerrar-emergente": function () {
                if (emergente && !emergente.closed) {
                    emergente.close();
                    Royal.notificar("Ventana cerrada");
                } else {
                    Royal.notificar("No hay otra ventana abierta");
                }
            },
            "imprimir": function () {
                window.print();
            },
            "bajar": function () {
                window.scrollBy({ top: 400, behavior: "smooth" });
            },
            // ---- location ----
            "cambiar-hash": function () {
                location.hash = "seccion-history";
            },
            "agregar-parametro": function () {
                location.search = "?atencion=RY" + (Math.floor(Math.random() * 9000) + 1000);
            },
            "recargar": function () {
                location.reload();
            },
            "ir-inicio": function () {
                location.assign("../Main/index.html");
            },
            "reemplazar": function () {
                if (confirm("Saldrás al inicio y esta página no quedará en tu historial. ¿Continuar?")) {
                    location.replace("../Main/index.html");
                }
            },
            // ---- history ----
            "atras": function () {
                history.back();
            },
            "adelante": function () {
                history.forward();
            },
            "atras-dos": function () {
                history.go(-2);
            },
            "push-state": function () {
                contadorPasos++;
                history.pushState({ paso: contadorPasos }, "", "?paso=" + contadorPasos);
                dibujarHistory();
                dibujarLocation();
                Royal.notificar("Paso " + contadorPasos + " guardado");
            },
            // ---- navigator ----
            "copiar-ua": function () {
                if (navigator.clipboard) {
                    navigator.clipboard.writeText("Navegador: " + detectarNavegador() + " | " + navigator.userAgent + " | Pantalla: " + screen.width + "x" + screen.height).then(function () {
                        Royal.notificar("Datos copiados. Pégalos en tu mensaje a soporte");
                    }, function () {
                        Royal.notificar("No se pudo copiar");
                    });
                } else {
                    Royal.notificar("Tu navegador no permite copiar");
                }
            },
            "actualizar": function () {
                dibujarTodo();
                Royal.notificar("Revisión actualizada");
            }
        };

        document.getElementById("panel-navegacion").addEventListener("click", function (evento) {
            const boton = evento.target.closest("[data-accion]");
            if (!boton) {
                return;
            }
            const funcion = acciones[boton.getAttribute("data-accion")];
            if (funcion) {
                funcion();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        iniciarFuncionesGlobales();
        iniciarPanelNavegacion();
    });
})();
