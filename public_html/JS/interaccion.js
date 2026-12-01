/* =====================================================================
   BINGO Y APUESTAS ROYAL - TERCERA ENTREGA
   Archivo: JS/interaccion.js
   Se carga en todas las páginas; cada módulo revisa si su página tiene
   los elementos que necesita y, si no, no hace nada.
     1. Tarjeta de bingo con sorteo (Bingo/pedir-bingo.html)
        -> Punto (l): arreglo bidimensional 5x5, arreglos 1D, operadores.
        -> Punto (m): for, forEach, while, if-else, switch, confirm/prompt/alert.
     2. Calculadoras de apuestas (Apuestas/apostar-deportes.html y
        apostar-carreras.html) -> Puntos (l) y (m).
     3. Validación de formularios (registro, login, contacto, reclamos)
        -> Punto (m): decisiones, funciones, confirm/alert.
     4. Blog (Main/blog.html): filtro por categoría y suscripción
        -> Punto (l): arreglos y objetos contador; punto (m): forEach,
           switch y validación.
   Reutiliza el objeto global Royal de JS/menu.js (punto o) para los
   modales y avisos.
   ===================================================================== */

(function () {
    "use strict";

    /* -----------------------------------------------------------------
       FUNCIONES COMUNES
       ----------------------------------------------------------------- */
    function soles(numero) {
        return "S/ " + numero.toFixed(2);
    }

    function aleatorio(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // Muestra un modal con Royal (menu.js). Si ya existe uno con ese id
    // se elimina primero para no duplicarlo. Si Royal no está, usa alert.
    function mostrarModal(id, titulo, html, icono) {
        if (window.Royal && typeof Royal.crearModal === "function") {
            const anterior = document.getElementById(id);
            if (anterior) {
                anterior.remove();
            }
            Royal.crearModal({
                id: id,
                titulo: titulo,
                icono: icono || "../IMG/ICONOS/corona.svg",
                contenido: html,
                botones: [{ texto: "Aceptar", clase: "boton-dorado" }]
            });
            Royal.abrirModal(id);
        } else {
            alert(titulo);
        }
    }

    function avisar(texto) {
        if (window.Royal && typeof Royal.notificar === "function") {
            Royal.notificar(texto);
        }
    }

    /* =================================================================
       1. TARJETA DE BINGO INTERACTIVA (Bingo/pedir-bingo.html)
       ================================================================= */
    function iniciarBingo() {
        const tabla = document.querySelector(".tabla-bingo");
        if (!tabla) {
            return;
        }

        // Punto (l): constantes y arreglos
        const LETRAS = ["B", "I", "N", "G", "O"];                // arreglo 1D
        const RANGOS = [[1, 15], [16, 30], [31, 45], [46, 60], [61, 75]]; // arreglo 2D
        const TAMANO = 5;
        const LIBRE = 0; // la casilla central (FREE) se guarda como 0

        let tarjeta = [];    // matriz 5x5 con los números
        let marcadas = [];   // matriz 5x5 de booleanos
        let bolillero = [];  // números que aún no salen
        let cantados = [];   // números que ya salieron (en orden)

        const cuerpo = tabla.querySelector("tbody");
        const leyenda = tabla.querySelector("caption");

        // ---- Lee la tarjeta que ya está en el HTML y la pasa a la matriz ----
        function leerTarjetaDelHTML() {
            tarjeta = [];
            const filas = cuerpo.querySelectorAll("tr");
            for (let f = 0; f < filas.length; f++) {
                tarjeta[f] = [];
                const celdas = filas[f].querySelectorAll("td");
                for (let c = 0; c < celdas.length; c++) {
                    const numero = parseInt(celdas[c].textContent, 10);
                    tarjeta[f][c] = isNaN(numero) ? LIBRE : numero;
                }
            }
        }

        // ---- Genera una tarjeta nueva al azar (números sin repetir por columna) ----
        function generarTarjeta() {
            tarjeta = [];
            for (let f = 0; f < TAMANO; f++) {
                tarjeta[f] = [];
            }
            for (let c = 0; c < TAMANO; c++) {
                const usados = [];
                let f = 0;
                // while: se repite hasta tener 5 números distintos en la columna
                while (f < TAMANO) {
                    const n = aleatorio(RANGOS[c][0], RANGOS[c][1]);
                    if (usados.indexOf(n) === -1) {
                        usados.push(n);
                        tarjeta[f][c] = n;
                        f++;
                    }
                }
            }
            tarjeta[2][2] = LIBRE; // casilla central libre
            dibujarTarjeta();
        }

        // ---- Dibuja la matriz en la tabla (misma estructura que el HTML original) ----
        function dibujarTarjeta() {
            cuerpo.innerHTML = "";
            tarjeta.forEach(function (filaNumeros) {
                const tr = document.createElement("tr");
                filaNumeros.forEach(function (numero) {
                    const td = document.createElement("td");
                    if (numero === LIBRE) {
                        td.className = "libre";
                        td.textContent = "FREE";
                    } else {
                        td.innerHTML = "<label class='casilla'><input type='checkbox' name='n" +
                            numero + "'> " + numero + "</label>";
                    }
                    tr.appendChild(td);
                });
                cuerpo.appendChild(tr);
            });
        }

        // ---- Lee qué casillas marcó el jugador ----
        function leerMarcadas() {
            marcadas = [];
            const filas = cuerpo.querySelectorAll("tr");
            for (let f = 0; f < TAMANO; f++) {
                marcadas[f] = [];
                const celdas = filas[f].querySelectorAll("td");
                for (let c = 0; c < TAMANO; c++) {
                    const casilla = celdas[c].querySelector("input");
                    // La casilla libre siempre cuenta como marcada (operador lógico ||)
                    marcadas[f][c] = tarjeta[f][c] === LIBRE || (casilla !== null && casilla.checked);
                }
            }
        }

        // ---- Bolillero: arreglo del 1 al 75 ----
        function reiniciarBolillero() {
            bolillero = [];
            for (let n = 1; n <= 75; n++) {
                bolillero.push(n);
            }
            cantados = [];
        }

        // Letra de una bola según su rango (switch con cálculo aritmético)
        function letraDe(numero) {
            switch (Math.ceil(numero / 15)) {
                case 1: return "B";
                case 2: return "I";
                case 3: return "N";
                case 4: return "G";
                default: return "O";
            }
        }

        // ---- Panel del sorteo (creado con el DOM) ----
        const panel = document.createElement("div");
        panel.className = "panel-sorteo";
        panel.innerHTML =
            "<div class='bola-actual' id='bola-actual' aria-live='polite'>?</div>" +
            "<div class='datos-sorteo'>" +
            "<p>Bolas cantadas: <strong id='contador-bolas'>0</strong> / 75</p>" +
            "<p>En tu tarjeta: <strong id='aciertos-bolas'>0</strong> / 24</p>" +
            "<label class='opcion opcion-mini'><input type='checkbox' id='auto-marcar'> Marcar automáticamente</label>" +
            "</div>" +
            "<div class='historial-bolas' id='historial-bolas'></div>";
        tabla.closest(".contenedor-tabla").after(panel);

        const acciones = document.querySelector(".boton-bingo").parentElement;
        const btnSortear = document.createElement("button");
        btnSortear.type = "button";
        btnSortear.className = "boton-dorado";
        btnSortear.textContent = "Sortear bola";
        const btnNueva = document.createElement("button");
        btnNueva.type = "button";
        btnNueva.className = "boton";
        btnNueva.textContent = "Nueva tarjeta";
        acciones.insertBefore(btnNueva, acciones.firstChild);
        acciones.insertBefore(btnSortear, acciones.firstChild);

        function actualizarPanel() {
            document.getElementById("contador-bolas").textContent = cantados.length;
            // Cuenta cuántas bolas cantadas están en la tarjeta (for anidado)
            let aciertos = 0;
            for (let f = 0; f < TAMANO; f++) {
                for (let c = 0; c < TAMANO; c++) {
                    if (tarjeta[f][c] !== LIBRE && cantados.indexOf(tarjeta[f][c]) !== -1) {
                        aciertos++;
                    }
                }
            }
            document.getElementById("aciertos-bolas").textContent = aciertos;

            const historial = document.getElementById("historial-bolas");
            historial.innerHTML = "";
            cantados.forEach(function (n) {
                const bola = document.createElement("span");
                bola.textContent = letraDe(n) + n;
                historial.appendChild(bola);
            });

            // Resalta en la tarjeta los números que ya salieron
            cuerpo.querySelectorAll(".casilla").forEach(function (casilla) {
                const n = parseInt(casilla.textContent, 10);
                casilla.classList.toggle("cantada", cantados.indexOf(n) !== -1);
            });
        }

        function sortear() {
            if (bolillero.length === 0) {
                avisar("Ya salieron las 75 bolas.");
                return;
            }
            const indice = aleatorio(0, bolillero.length - 1);
            const bola = bolillero.splice(indice, 1)[0];
            cantados.push(bola);
            const visor = document.getElementById("bola-actual");
            visor.textContent = letraDe(bola) + bola;
            visor.classList.remove("girando");
            void visor.offsetWidth; // reinicia la animación
            visor.classList.add("girando");

            if (document.getElementById("auto-marcar").checked) {
                const casilla = cuerpo.querySelector("input[name='n" + bola + "']");
                if (casilla) {
                    casilla.checked = true;
                }
            }
            actualizarPanel();
        }

        // ---- Verifica si hay BINGO: filas, columnas y diagonales ----
        function contarLineas() {
            let lineas = 0;
            let diagonal1 = true;
            let diagonal2 = true;
            for (let i = 0; i < TAMANO; i++) {
                let filaCompleta = true;
                let columnaCompleta = true;
                for (let j = 0; j < TAMANO; j++) {
                    filaCompleta = filaCompleta && marcadas[i][j];
                    columnaCompleta = columnaCompleta && marcadas[j][i];
                }
                if (filaCompleta) { lineas++; }
                if (columnaCompleta) { lineas++; }
                diagonal1 = diagonal1 && marcadas[i][i];
                diagonal2 = diagonal2 && marcadas[i][TAMANO - 1 - i];
            }
            if (diagonal1) { lineas++; }
            if (diagonal2) { lineas++; }
            return lineas;
        }

        function verificarBingo() {
            leerMarcadas();

            // Primero se revisa que no haya marcado números que no salieron
            const errores = [];
            for (let f = 0; f < TAMANO; f++) {
                for (let c = 0; c < TAMANO; c++) {
                    const n = tarjeta[f][c];
                    if (n !== LIBRE && marcadas[f][c] && cantados.indexOf(n) === -1) {
                        errores.push(n);
                    }
                }
            }
            if (cantados.length === 0) {
                alert("Primero sortea algunas bolas con el botón \"Sortear bola\".");
                return;
            }
            if (errores.length > 0) {
                alert("Marcaste números que aún no salen: " + errores.join(", "));
                return;
            }

            const lineas = contarLineas();
            let mensaje;
            // Decisión múltiple según la cantidad de líneas
            if (lineas === 0) {
                mensaje = "Todavía no tienes ninguna línea completa. ¡Sigue jugando!";
            } else if (lineas === 1) {
                mensaje = "¡BINGO! Completaste 1 línea con " + cantados.length + " bolas.";
            } else if (lineas < 12) {
                mensaje = "¡SÚPER BINGO! Completaste " + lineas + " líneas.";
            } else {
                mensaje = "¡CARTÓN LLENO! Ganaste el pozo Royal.";
            }
            if (lineas > 0) {
                mostrarModal("modal-bingo", "¡Bingo verificado!",
                    "<p class='edad-grande'>" + lineas + "</p><p>" + mensaje + "</p>",
                    "../IMG/ICONOS/bola-bingo.svg");
            } else {
                alert(mensaje);
            }
        }

        function nuevaPartida() {
            const seguir = cantados.length === 0 ||
                confirm("¿Empezar con una tarjeta nueva? Se perderá la partida actual.");
            if (!seguir) {
                return;
            }
            const nombre = prompt("¿A nombre de quién va la tarjeta?", "Jugador Royal");
            generarTarjeta();
            reiniciarBolillero();
            const numeroTarjeta = aleatorio(1000, 9999);
            leyenda.textContent = "Tarjeta N.° " + numeroTarjeta + " - " +
                (nombre && nombre.trim() !== "" ? nombre.trim() : "Sala Royal");
            document.getElementById("bola-actual").textContent = "?";
            actualizarPanel();
            avisar("Tarjeta nueva lista. ¡Suerte!");
        }

        btnSortear.addEventListener("click", sortear);
        btnNueva.addEventListener("click", nuevaPartida);
        document.querySelector(".boton-bingo").addEventListener("click", verificarBingo);

        // Carga inicial: se usa la tarjeta del HTML
        leerTarjetaDelHTML();
        reiniciarBolillero();
        actualizarPanel();

        iniciarPedidoTarjetas();
    }

    /* ---- Pedido de tarjetas: total con descuento (else-if y switch) ---- */
    function iniciarPedidoTarjetas() {
        const sala = document.getElementById("sala");
        const cantidad = document.getElementById("cantidad");
        if (!sala || !cantidad) {
            return;
        }
        const formulario = sala.form;
        formulario.noValidate = true;

        const resumen = document.createElement("div");
        resumen.className = "resumen-apuesta";
        resumen.innerHTML =
            "<div><span>Precio</span><strong id='ped-precio'>-</strong></div>" +
            "<div><span>Descuento</span><strong id='ped-descuento'>0%</strong></div>" +
            "<div><span>Total</span><strong id='ped-total'>S/ 0.00</strong></div>";
        formulario.querySelector(".botones-formulario").before(resumen);

        function precioDeSala(valor) {
            switch (valor) {
                case "clasica": return 2;
                case "relampago": return 3;
                case "royal": return 5;
                default: return 0;
            }
        }

        function calcular() {
            const precio = precioDeSala(sala.value);
            const n = parseInt(cantidad.value, 10) || 0;
            let descuento;
            if (n >= 10) {
                descuento = 0.2;
            } else if (n >= 5) {
                descuento = 0.1;
            } else {
                descuento = 0;
            }
            const total = precio * n * (1 - descuento);
            document.getElementById("ped-precio").textContent = precio > 0 ? soles(precio) : "-";
            document.getElementById("ped-descuento").textContent = (descuento * 100) + "%";
            document.getElementById("ped-total").textContent = soles(total);
            return { precio: precio, n: n, total: total };
        }

        sala.addEventListener("change", calcular);
        cantidad.addEventListener("input", calcular);
        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();
            limpiarErrores(formulario);
            const datos = calcular();
            let valido = true;
            if (datos.precio === 0) {
                marcarError(sala, "Elige una sala.");
                valido = false;
            }
            if (datos.n < 1 || datos.n > 10) {
                marcarError(cantidad, "La cantidad debe estar entre 1 y 10.");
                valido = false;
            }
            if (valido && confirm("¿Confirmas el pedido de " + datos.n + " tarjeta(s) por " + soles(datos.total) + "?")) {
                mostrarModal("modal-pedido", "Pedido registrado",
                    "<p>Recibirás <strong>" + datos.n + "</strong> tarjeta(s) de la sala <strong>" +
                    sala.options[sala.selectedIndex].text + "</strong>.</p><p>Total: <strong>" +
                    soles(datos.total) + "</strong></p>", "../IMG/ICONOS/bola-bingo.svg");
            }
        });
        calcular();
    }

    /* =================================================================
       2. CALCULADORAS DE GANANCIAS EN APUESTAS
       ================================================================= */
    const MONTO_MIN = 1;
    const MONTO_MAX = 5000;
    const BONO_VIP = 0.05; // +5% de ganancia si se apuesta S/ 500 o más

    // ---- Deportes: cuotas en un arreglo bidimensional [partido][resultado] ----
    function iniciarApuestaDeportes() {
        const partido = document.getElementById("partido");
        const monto = document.getElementById("monto");
        if (!partido || !monto) {
            return;
        }
        const formulario = partido.form;
        formulario.noValidate = true;

        const PARTIDOS = ["AB", "CD", "EF", "XY", "HT", "LA"];
        const RESULTADOS = ["local", "empate", "visitante"];
        const CUOTAS = [
            [1.80, 3.20, 4.10],
            [2.10, 3.00, 3.40],
            [1.55, 3.60, 5.20],
            [2.40, 2.90, 2.80],
            [1.70, 12.0, 2.15], // baloncesto: empate casi imposible
            [1.95, 11.5, 1.85]
        ];
        const cajas = formulario.querySelectorAll(".resumen-apuesta strong");

        function calcular() {
            const fila = PARTIDOS.indexOf(partido.value);
            const elegido = formulario.querySelector("input[name='resultado']:checked");
            const columna = elegido ? RESULTADOS.indexOf(elegido.value) : -1;
            const apuesta = parseFloat(monto.value) || 0;
            const cuota = fila >= 0 && columna >= 0 ? CUOTAS[fila][columna] : 0;

            let pago = apuesta * cuota;
            if (apuesta >= 500 && cuota > 0) {
                pago += (pago - apuesta) * BONO_VIP; // bono sobre la ganancia neta
            }
            cajas[0].textContent = cuota > 0 ? cuota.toFixed(2) : "-";
            cajas[1].textContent = soles(apuesta);
            cajas[2].textContent = soles(pago);
            return { cuota: cuota, apuesta: apuesta, pago: pago, elegido: elegido };
        }

        partido.addEventListener("change", calcular);
        monto.addEventListener("input", calcular);
        formulario.querySelectorAll("input[name='resultado']").forEach(function (radio) {
            radio.addEventListener("change", calcular);
        });
        formulario.addEventListener("reset", function () {
            setTimeout(function () { calcular(); limpiarErrores(formulario); }, 0);
        });

        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();
            limpiarErrores(formulario);
            const d = calcular();
            let valido = true;
            if (partido.value === "") {
                marcarError(partido, "Selecciona un partido.");
                valido = false;
            }
            if (!d.elegido) {
                marcarError(formulario.querySelector(".opciones-grid"), "Elige un resultado.");
                valido = false;
            }
            // Operadores lógicos: el monto debe cumplir ambas condiciones
            if (!(d.apuesta >= MONTO_MIN && d.apuesta <= MONTO_MAX)) {
                marcarError(monto, "El monto debe estar entre S/ 1 y S/ 5 000.");
                valido = false;
            }
            if (!valido) {
                return;
            }
            const texto = partido.options[partido.selectedIndex].text;
            if (confirm("¿Confirmas apostar " + soles(d.apuesta) + " en " + texto + "?")) {
                mostrarModal("modal-apuesta", "Apuesta registrada",
                    ticket([
                        ["Partido", texto],
                        ["Resultado", d.elegido.parentElement.textContent.trim()],
                        ["Cuota", d.cuota.toFixed(2)],
                        ["Apuesta", soles(d.apuesta)],
                        ["Pago posible", soles(d.pago)],
                        ["Ganancia neta", soles(d.pago - d.apuesta)]
                    ]), "../IMG/ICONOS/balon.svg");
                formulario.reset();
            }
        });
        calcular();
    }

    // ---- Carreras: cuota del caballo x factor del tipo de apuesta ----
    function iniciarApuestaCarreras() {
        const monto = document.getElementById("monto-carrera");
        const tipo = document.getElementById("tipo-apuesta");
        if (!monto || !tipo) {
            return;
        }
        const formulario = monto.form;
        formulario.noValidate = true;

        const CABALLOS = ["relampago", "tormenta", "imperial", "trueno", "centella"];
        const CUOTAS = [2.50, 3.10, 1.90, 4.00, 5.50];

        // Se agrega el resumen con la misma clase que en Deportes
        const resumen = document.createElement("div");
        resumen.className = "resumen-apuesta";
        resumen.innerHTML =
            "<div><span>Cuota final</span><strong>-</strong></div>" +
            "<div><span>Apuesta</span><strong>S/ 0.00</strong></div>" +
            "<div><span>Ganancia posible</span><strong>S/ 0.00</strong></div>";
        formulario.querySelector(".botones-formulario").before(resumen);
        const cajas = resumen.querySelectorAll("strong");

        function factorDe(tipoApuesta) {
            switch (tipoApuesta) {
                case "ganador": return 1;
                case "segundo": return 0.6;
                case "podio": return 0.35;
                default: return 0;
            }
        }

        function calcular() {
            const elegido = formulario.querySelector("input[name='caballo']:checked");
            const i = elegido ? CABALLOS.indexOf(elegido.value) : -1;
            const apuesta = parseFloat(monto.value) || 0;
            let cuota = 0;
            if (i >= 0 && factorDe(tipo.value) > 0) {
                cuota = Math.max(1.1, CUOTAS[i] * factorDe(tipo.value)); // cuota mínima 1.10
            }
            let pago = apuesta * cuota;
            if (apuesta >= 500 && cuota > 0) {
                pago += (pago - apuesta) * BONO_VIP;
            }
            cajas[0].textContent = cuota > 0 ? cuota.toFixed(2) : "-";
            cajas[1].textContent = soles(apuesta);
            cajas[2].textContent = soles(pago);
            return { elegido: elegido, cuota: cuota, apuesta: apuesta, pago: pago };
        }

        formulario.querySelectorAll("input[name='caballo']").forEach(function (radio) {
            radio.addEventListener("change", calcular);
        });
        tipo.addEventListener("change", calcular);
        monto.addEventListener("input", calcular);
        formulario.addEventListener("reset", function () {
            setTimeout(function () { calcular(); limpiarErrores(formulario); }, 0);
        });

        formulario.addEventListener("submit", function (evento) {
            evento.preventDefault();
            limpiarErrores(formulario);
            const d = calcular();
            let valido = true;
            if (!d.elegido) {
                marcarError(formulario.querySelector(".opciones-grid"), "Elige un caballo.");
                valido = false;
            }
            if (tipo.value === "") {
                marcarError(tipo, "Elige el tipo de apuesta.");
                valido = false;
            }
            if (d.apuesta < MONTO_MIN || d.apuesta > MONTO_MAX) {
                marcarError(monto, "El monto debe estar entre S/ 1 y S/ 5 000.");
                valido = false;
            }
            if (valido && confirm("¿Confirmas apostar " + soles(d.apuesta) + "?")) {
                mostrarModal("modal-apuesta", "Apuesta registrada",
                    ticket([
                        ["Caballo", d.elegido.parentElement.textContent.trim()],
                        ["Tipo", tipo.options[tipo.selectedIndex].text],
                        ["Cuota final", d.cuota.toFixed(2)],
                        ["Apuesta", soles(d.apuesta)],
                        ["Pago posible", soles(d.pago)]
                    ]), "../IMG/ICONOS/caballo.svg");
                formulario.reset();
            }
        });
        calcular();
    }

    // Arma una tabla HTML con los datos del ticket (arreglo bidimensional)
    function ticket(filas) {
        let html = "<table class='tabla-ticket'>";
        for (let i = 0; i < filas.length; i++) {
            html += "<tr><th>" + filas[i][0] + "</th><td>" + filas[i][1] + "</td></tr>";
        }
        return html + "</table>";
    }

    /* =================================================================
       3. VALIDACIÓN DE FORMULARIOS (punto m: decisiones y funciones)
       ================================================================= */
    const EXP = {
        nombre: /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' ]{2,40}$/,
        dni: /^\d{8}$/,
        correo: /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/,
        celular: /^9\d{8}$/,
        usuario: /^[A-Za-z0-9_]{4,15}$/
    };

    // Muestra el mensaje de error debajo del campo
    function marcarError(campo, mensaje) {
        const grupo = campo.closest(".grupo-campo") || campo.parentElement;
        campo.classList.add("campo-error");
        const span = document.createElement("span");
        span.className = "mensaje-error";
        span.textContent = mensaje;
        if (campo.matches(".grupo-campo, .opciones-grid")) {
            campo.after(span);
        } else if (campo.type === "checkbox" && campo.closest("label")) {
            campo.closest("label").after(span); // casillas de aceptación
        } else if (campo.closest(".lab-controles, .form-compacto") && !campo.closest(".grupo-campo")) {
            campo.after(span);
        } else {
            grupo.appendChild(span);
        }
    }

    function limpiarErrores(formulario) {
        formulario.querySelectorAll(".mensaje-error").forEach(function (s) { s.remove(); });
        formulario.querySelectorAll(".campo-error").forEach(function (c) { c.classList.remove("campo-error"); });
    }

    // Calcula la edad a partir de una fecha "aaaa-mm-dd"
    function calcularEdad(texto) {
        const nacimiento = new Date(texto + "T00:00:00");
        const hoy = new Date();
        let edad = hoy.getFullYear() - nacimiento.getFullYear();
        const aunNoCumple = hoy.getMonth() < nacimiento.getMonth() ||
            (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate());
        if (aunNoCumple) {
            edad--;
        }
        return edad;
    }

    /* Valida un formulario con una lista de reglas.
       Cada regla = [campo, función que devuelve "" si está bien o el mensaje de error]. */
    function validar(formulario, reglas) {
        limpiarErrores(formulario);
        let errores = 0;
        reglas.forEach(function (regla) {
            const campo = regla[0];
            if (!campo) {
                return;
            }
            const mensaje = regla[1](campo.value ? campo.value.trim() : "");
            if (mensaje !== "") {
                marcarError(campo, mensaje);
                errores++;
            }
        });
        if (errores > 0) {
            const primero = formulario.querySelector(".campo-error");
            if (primero && typeof primero.focus === "function") {
                primero.focus();
            }
            avisar("Revisa " + errores + (errores === 1 ? " campo marcado." : " campos marcados."));
        }
        return errores === 0;
    }

    function obligatorio(texto) {
        return function (v) { return v === "" ? texto : ""; };
    }

    function iniciarFormularios() {
        const pagina = location.pathname.split("/").pop();

        // Registro: se reconoce por el campo de confirmación de contraseña
        const password2 = document.getElementById("password2");
        if (password2) {
            validarRegistro(password2.form);
            return;
        }
        if (document.querySelector("form.form-compacto") && pagina.indexOf("login") !== -1) {
            validarLogin(document.querySelector("form.form-compacto"));
            return;
        }
        if (document.getElementById("mensaje") && pagina.indexOf("contacto") !== -1) {
            validarContacto(document.getElementById("mensaje").form);
            return;
        }
        if (document.getElementById("r-detalle")) {
            validarReclamo(document.getElementById("r-detalle").form);
        }
    }

    // ---- Formulario de registro ----
    function validarRegistro(f) {
        f.noValidate = true;
        const $ = function (id) { return document.getElementById(id); };

        // Valor del rango visible en vivo
        const limite = $("limite");
        if (limite) {
            const valor = document.createElement("span");
            valor.className = "ayuda valor-rango";
            limite.after(valor);
            const mostrar = function () { valor.textContent = "Límite elegido: S/ " + limite.value; };
            limite.addEventListener("input", mostrar);
            mostrar();
        }

        f.addEventListener("submit", function (evento) {
            evento.preventDefault();
            const ok = validar(f, [
                [$("nombre"), function (v) { return EXP.nombre.test(v) ? "" : "Solo letras (2 a 40)."; }],
                [$("apellido"), function (v) { return EXP.nombre.test(v) ? "" : "Solo letras (2 a 40)."; }],
                [$("dni"), function (v) { return EXP.dni.test(v) ? "" : "El DNI tiene 8 dígitos."; }],
                [$("fecha"), function (v) {
                    if (v === "") { return "Ingresa tu fecha de nacimiento."; }
                    const edad = calcularEdad(v);
                    if (edad < 18) { return "Debes ser mayor de 18 años (tienes " + edad + ")."; }
                    if (edad > 110) { return "Revisa la fecha."; }
                    return "";
                }],
                [$("correo"), function (v) { return EXP.correo.test(v) ? "" : "Correo no válido."; }],
                [$("celular"), function (v) { return v === "" || EXP.celular.test(v) ? "" : "9 dígitos y empieza con 9."; }],
                [$("usuario"), function (v) { return EXP.usuario.test(v) ? "" : "4 a 15 letras, números o _."; }],
                [$("tipo"), obligatorio("Elige un tipo de cliente.")],
                [$("password"), function (v) {
                    if (v.length < 8) { return "Mínimo 8 caracteres."; }
                    if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) { return "Debe tener letras y números."; }
                    return "";
                }],
                [$("password2"), function (v) { return v === $("password").value.trim() && v !== "" ? "" : "Las contraseñas no coinciden."; }],
                [f.querySelector("input[name='terminos']"), function () {
                    return f.querySelector("input[name='terminos']").checked ? "" : "Debes aceptar los términos.";
                }]
            ]);
            if (!ok) {
                return;
            }
            const intereses = [];
            f.querySelectorAll("input[name='interes']:checked").forEach(function (c) {
                intereses.push(c.parentElement.textContent.trim());
            });
            mostrarModal("modal-registro", "¡Registro exitoso!",
                ticket([
                    ["Cliente", $("nombre").value.trim() + " " + $("apellido").value.trim()],
                    ["Usuario", $("usuario").value.trim()],
                    ["Edad", calcularEdad($("fecha").value) + " años"],
                    ["Intereses", intereses.length > 0 ? intereses.join(", ") : "Ninguno"],
                    ["Límite semanal", limite ? "S/ " + limite.value : "-"]
                ]), "../IMG/ICONOS/usuario.svg");
            f.reset();
            if (limite) { limite.dispatchEvent(new Event("input")); }
        });
    }

    // ---- Login: usuario de demostración y 3 intentos ----
    function validarLogin(f) {
        f.noValidate = true;
        const USUARIOS = [
            { usuario: "demo", clave: "royal1234" },
            { usuario: "joaquin", clave: "bingo2026" }
        ];
        const MAX_INTENTOS = 3;
        let intentos = 0;
        const usuario = document.getElementById("usuario");
        const clave = document.getElementById("password");

        f.addEventListener("submit", function (evento) {
            evento.preventDefault();
            const ok = validar(f, [
                [usuario, obligatorio("Ingresa tu usuario.")],
                [clave, obligatorio("Ingresa tu contraseña.")]
            ]);
            if (!ok) {
                return;
            }
            // Búsqueda con for: se detiene al encontrar la cuenta
            let encontrado = null;
            for (let i = 0; i < USUARIOS.length; i++) {
                if (USUARIOS[i].usuario === usuario.value.trim().toLowerCase() && USUARIOS[i].clave === clave.value) {
                    encontrado = USUARIOS[i];
                    break;
                }
            }
            if (encontrado) {
                intentos = 0;
                mostrarModal("modal-login", "Bienvenido, " + encontrado.usuario,
                    "<p>Iniciaste sesión correctamente. ¡Buena suerte en las salas!</p>", "../IMG/ICONOS/usuario.svg");
                f.reset();
            } else {
                intentos++;
                const restantes = MAX_INTENTOS - intentos;
                if (restantes > 0) {
                    marcarError(clave, "Usuario o contraseña incorrectos. Te quedan " + restantes + " intento(s).");
                } else {
                    alert("Superaste los " + MAX_INTENTOS + " intentos. Espera 10 segundos.");
                    const boton = f.querySelector("button[type='submit']");
                    boton.disabled = true;
                    setTimeout(function () {
                        boton.disabled = false;
                        intentos = 0;
                    }, 10000);
                }
            }
        });
    }

    // ---- Contacto: contador de caracteres ----
    function validarContacto(f) {
        f.noValidate = true;
        const $ = function (id) { return document.getElementById(id); };
        const MAX = 500;
        const mensaje = $("mensaje");
        const contador = document.createElement("span");
        contador.className = "ayuda contador-caracteres";
        mensaje.after(contador);
        mensaje.setAttribute("maxlength", MAX);
        const contar = function () { contador.textContent = mensaje.value.length + " / " + MAX + " caracteres"; };
        mensaje.addEventListener("input", contar);
        contar();

        f.addEventListener("submit", function (evento) {
            evento.preventDefault();
            const ok = validar(f, [
                [$("nombre"), function (v) { return EXP.nombre.test(v) ? "" : "Solo letras (2 a 40)."; }],
                [$("correo"), function (v) { return EXP.correo.test(v) ? "" : "Correo no válido."; }],
                [$("telefono"), function (v) { return v === "" || EXP.celular.test(v) ? "" : "9 dígitos y empieza con 9."; }],
                [$("tipo"), obligatorio("Elige el tipo de mensaje.")],
                [mensaje, function (v) { return v.length >= 10 ? "" : "Escribe al menos 10 caracteres."; }],
                [f.querySelector("input[name='politica']"), function () {
                    return f.querySelector("input[name='politica']:checked") ? "" : "Debes aceptar la política de privacidad.";
                }]
            ]);
            if (!ok) {
                return;
            }
            const medio = f.querySelector("input[name='medio']:checked");
            mostrarModal("modal-contacto", "Mensaje enviado",
                "<p>Gracias, <strong>" + $("nombre").value.trim() + "</strong>. Te responderemos por <strong>" +
                (medio ? medio.parentElement.textContent.trim() : "correo") + "</strong>.</p>",
                "../IMG/ICONOS/correo.svg");
            f.reset();
            contar();
        });
    }

    // ---- Libro de reclamaciones: el número de documento depende del tipo (switch) ----
    function validarReclamo(f) {
        f.noValidate = true;
        const $ = function (id) { return document.getElementById(id); };

        function reglaDocumento(v) {
            switch ($("r-doc").value) {
                case "dni":
                    return /^\d{8}$/.test(v) ? "" : "El DNI tiene 8 dígitos.";
                case "ce":
                    return /^\d{9}$/.test(v) ? "" : "El carné de extranjería tiene 9 dígitos.";
                case "pasaporte":
                    return /^[A-Za-z0-9]{6,12}$/.test(v) ? "" : "Pasaporte: 6 a 12 letras o números.";
                default:
                    return "Primero elige el tipo de documento.";
            }
        }

        f.addEventListener("submit", function (evento) {
            evento.preventDefault();
            const ok = validar(f, [
                [$("r-nombre"), function (v) { return EXP.nombre.test(v) ? "" : "Solo letras (2 a 40)."; }],
                [$("r-doc"), obligatorio("Elige el tipo de documento.")],
                [$("r-numdoc"), reglaDocumento],
                [$("r-tel"), function (v) { return v === "" || EXP.celular.test(v) ? "" : "9 dígitos y empieza con 9."; }],
                [$("r-correo"), function (v) { return EXP.correo.test(v) ? "" : "Correo no válido."; }],
                [$("r-servicio"), obligatorio("Elige el servicio.")],
                [$("r-fecha"), function (v) {
                    if (v === "") { return "Ingresa la fecha del incidente."; }
                    return new Date(v + "T00:00:00") > new Date() ? "La fecha no puede ser futura." : "";
                }],
                [$("r-detalle"), function (v) { return v.length >= 20 ? "" : "Describe lo ocurrido (mínimo 20 caracteres)."; }],
                [f.querySelector("input[name='declaracion']"), function () {
                    return f.querySelector("input[name='declaracion']").checked ? "" : "Debes aceptar la declaración.";
                }]
            ]);
            if (!ok) {
                return;
            }
            const tipo = f.querySelector("input[name='tipo']:checked");
            const tipoTexto = tipo && tipo.value === "queja" ? "queja" : "reclamo";
            if (!confirm("¿Deseas registrar tu " + tipoTexto + "? No podrás editarlo después.")) {
                return;
            }
            const codigo = "LR-" + new Date().getFullYear() + "-" + String(aleatorio(1, 99999)).padStart(5, "0");
            mostrarModal("modal-reclamo", "Hoja registrada",
                "<p>Tu " + tipoTexto + " fue registrado con el código:</p><p class='edad-grande'>" + codigo +
                "</p><p>Te responderemos en un plazo máximo de 15 días hábiles.</p>",
                "../IMG/ICONOS/reclamo.svg");
            f.reset();
        });
    }

    /* =================================================================
       4. BLOG (Main/blog.html): filtro por categoría y suscripción
       ================================================================= */
    function iniciarBlog() {
        const lista = document.querySelector(".blog-lista");
        if (!lista) {
            return;
        }
        // Punto (l): arreglo con las entradas y objeto contador por categoría
        const entradas = Array.prototype.slice.call(lista.querySelectorAll(".entrada-blog"));
        const botones = document.querySelectorAll(".filtro-blog button");
        const contador = document.getElementById("contador-blog");
        const totales = { guias: 0, noticias: 0, deportes: 0, responsable: 0 };

        entradas.forEach(function (entrada) {
            totales[entrada.dataset.categoria]++;
        });

        // Nombre visible de cada categoría (switch-case)
        function nombreCategoria(clave) {
            switch (clave) {
                case "guias": return "Guías";
                case "noticias": return "Noticias";
                case "deportes": return "Deportes";
                case "responsable": return "Juego responsable";
                default: return "Todas";
            }
        }

        // Lista lateral con la cantidad de publicaciones de cada categoría
        const listaCategorias = document.getElementById("categorias-blog");
        if (listaCategorias) {
            listaCategorias.innerHTML = "";
            for (const clave in totales) {
                const li = document.createElement("li");
                li.textContent = nombreCategoria(clave) + " (" + totales[clave] + ")";
                listaCategorias.appendChild(li);
            }
        }

        function filtrar(categoria) {
            let visibles = 0;
            entradas.forEach(function (entrada) {
                const mostrar = categoria === "todas" || entrada.dataset.categoria === categoria;
                entrada.hidden = !mostrar;
                if (mostrar) {
                    visibles++;
                }
            });
            botones.forEach(function (b) {
                b.classList.toggle("activo", b.dataset.categoria === categoria);
            });
            contador.textContent = "Mostrando " + visibles + " de " + entradas.length +
                " publicaciones (" + nombreCategoria(categoria) + ")";
        }

        botones.forEach(function (boton) {
            boton.addEventListener("click", function () {
                filtrar(boton.dataset.categoria);
            });
        });
        filtrar("todas");

        // Suscripción: validación del correo con la expresión regular EXP.correo
        const formulario = document.getElementById("form-suscripcion");
        if (formulario) {
            formulario.noValidate = true;
            const correo = document.getElementById("correo-suscripcion");
            formulario.addEventListener("submit", function (evento) {
                evento.preventDefault();
                const ok = validar(formulario, [
                    [correo, function (v) { return EXP.correo.test(v) ? "" : "Ingresa un correo válido."; }]
                ]);
                if (ok) {
                    mostrarModal("modal-suscripcion", "¡Suscripción confirmada!",
                        "<p>Enviaremos las novedades del Blog Royal a <strong>" + correo.value.trim() + "</strong>.</p>",
                        "../IMG/ICONOS/blog.svg");
                    formulario.reset();
                }
            });
        }
    }

    /* -----------------------------------------------------------------
       ARRANQUE
       ----------------------------------------------------------------- */
    iniciarBingo();
    iniciarApuestaDeportes();
    iniciarApuestaCarreras();
    iniciarFormularios();
    iniciarBlog();
})();
