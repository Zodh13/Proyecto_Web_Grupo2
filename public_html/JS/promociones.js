/* =====================================================================
   BINGO Y APUESTAS ROYAL - CUARTA ENTREGA
   Archivo: JS/promociones.js  (solo lo usa Main/promociones.html)
   Cumple:
     - Punto (q): CLASES Y ESTRUCTURAS DE DATOS. Clases Promocion y
       GestorPromociones con objetos, un arreglo de objetos (vector 1D),
       un vector de canjes por día en cada promoción y una matriz 2D
       [promoción][día] con cálculos dentro de los métodos de la clase.
     - Punto (r): OPERACIONES DEL PROYECTO (CRUD). insertar, buscar,
       editar, eliminar, mostrar y ordenar promociones, integrado con
       HTML (Main/promociones.html), CSS (sección 21) y JavaScript.
     - Punto (p): ampliación del alcance: el catálogo de promociones deja
       de ser estático y se administra desde la propia página.
   Los datos se guardan en localStorage para que no se pierdan al recargar.
   Reutiliza el objeto global Royal de JS/menu.js (modales y avisos).
   ===================================================================== */

/* ---------------------------------------------------------------------
   PUNTO (q) - CLASE Promocion
   Cada promoción es un OBJETO creado con "new Promocion(...)".
   El atributo "canjes" es un VECTOR (arreglo 1D) de 7 posiciones:
   cuántas veces se usó la promoción cada día de la semana (Lun..Dom).
   --------------------------------------------------------------------- */
class Promocion {
    constructor(datos) {
        this.id = Number(datos.id);
        this.titulo = datos.titulo;
        this.categoria = datos.categoria;          // bingo | deportes | carreras | general
        this.descripcion = datos.descripcion;
        this.bono = Number(datos.bono);            // porcentaje de bono
        this.maximo = Number(datos.maximo);        // tope del bono en soles
        this.requisito = datos.requisito;
        this.fin = datos.fin;                      // fecha "aaaa-mm-dd"
        this.imagen = datos.imagen;
        this.destacada = Boolean(datos.destacada);
        this.canjes = Array.isArray(datos.canjes) && datos.canjes.length === 7
            ? datos.canjes.map(Number)
            : [0, 0, 0, 0, 0, 0, 0];
    }

    // Días que faltan para que termine (operadores aritméticos con fechas)
    diasRestantes() {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const fin = new Date(this.fin + "T00:00:00");
        return Math.round((fin - hoy) / 86400000);
    }

    estaVigente() {
        return this.diasRestantes() >= 0;
    }

    // Texto de la vigencia (decisiones else-if)
    textoVigencia() {
        const dias = this.diasRestantes();
        if (dias < 0) {
            return "Finalizada";
        } else if (dias === 0) {
            return "¡Termina hoy!";
        } else if (dias === 1) {
            return "Termina mañana";
        } else if (dias <= 7) {
            return "Quedan " + dias + " días";
        }
        return "Hasta el " + this.fin.split("-").reverse().join("/");
    }

    // Bono que recibe el cliente por un monto: porcentaje con tope máximo
    calcularBono(monto) {
        const bono = monto * this.bono / 100;
        return Math.min(bono, this.maximo);
    }

    // Suma del vector de canjes (estructura repetitiva for)
    totalCanjes() {
        let total = 0;
        for (let i = 0; i < this.canjes.length; i++) {
            total += this.canjes[i];
        }
        return total;
    }

    promedioCanjes() {
        return this.totalCanjes() / this.canjes.length;
    }

    nombreCategoria() {
        switch (this.categoria) {
            case "bingo": return "Bingo";
            case "deportes": return "Deportes";
            case "carreras": return "Carreras";
            default: return "General";
        }
    }

    // Objeto simple para guardarlo como JSON
    aObjeto() {
        return {
            id: this.id, titulo: this.titulo, categoria: this.categoria, descripcion: this.descripcion,
            bono: this.bono, maximo: this.maximo, requisito: this.requisito, fin: this.fin,
            imagen: this.imagen, destacada: this.destacada, canjes: this.canjes
        };
    }
}

/* ---------------------------------------------------------------------
   PUNTO (q) y (r) - CLASE GestorPromociones
   Guarda un ARREGLO DE OBJETOS Promocion y ofrece las operaciones
   insertar, buscar, editar, eliminar, mostrar y ordenar.
   --------------------------------------------------------------------- */
class GestorPromociones {
    constructor(clave) {
        this.clave = clave;                 // clave de localStorage
        this.promociones = [];              // arreglo 1D de objetos Promocion
        this.DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    }

    // Fecha "aaaa-mm-dd" a N días de hoy (para los datos iniciales)
    static fechaEnDias(dias) {
        const f = new Date();
        f.setDate(f.getDate() + dias);
        const mes = String(f.getMonth() + 1).padStart(2, "0");
        const dia = String(f.getDate()).padStart(2, "0");
        return f.getFullYear() + "-" + mes + "-" + dia;
    }

    static datosIniciales() {
        const F = GestorPromociones.fechaEnDias;
        return [
            { id: 1, titulo: "Bono de bienvenida", categoria: "general", descripcion: "Duplicamos tu primer depósito al crear tu cuenta Royal.", bono: 100, maximo: 100, requisito: "Cuenta nueva", fin: F(30), imagen: "MainImg.jpg", destacada: true, canjes: [12, 9, 14, 11, 18, 25, 21] },
            { id: 2, titulo: "Viernes de Bingo doble", categoria: "bingo", descripcion: "Todos los viernes el premio de la sala Royal se duplica.", bono: 50, maximo: 200, requisito: "Comprar 2 tarjetas", fin: F(21), imagen: "Bingo.jpg", destacada: true, canjes: [3, 4, 5, 6, 30, 8, 4] },
            { id: 3, titulo: "Súper cuota", categoria: "deportes", descripcion: "Cuotas mejoradas en los partidos más esperados del fin de semana.", bono: 20, maximo: 150, requisito: "Apuesta mínima S/ 10", fin: F(6), imagen: "Deportes.jpg", destacada: false, canjes: [5, 4, 6, 7, 10, 22, 26] },
            { id: 4, titulo: "Gran Premio x2", categoria: "carreras", descripcion: "Multiplica por dos tus ganancias en el Gran Premio del domingo.", bono: 100, maximo: 300, requisito: "Apuesta a ganador", fin: F(10), imagen: "Carreras.jpg", destacada: false, canjes: [0, 1, 2, 2, 4, 9, 28] },
            { id: 5, titulo: "Cashback de fin de semana", categoria: "general", descripcion: "Te devolvemos el 15% de lo apostado el sábado y domingo.", bono: 15, maximo: 80, requisito: "Cliente registrado", fin: F(1), imagen: "Promociones.jpg", destacada: false, canjes: [2, 1, 2, 3, 4, 16, 19] },
            { id: 6, titulo: "Relámpago nocturno", categoria: "bingo", descripcion: "Tarjetas con 10% extra en la sala Relámpago después de las 22:00.", bono: 10, maximo: 50, requisito: "Desde 5 tarjetas", fin: F(14), imagen: "Bingo.jpg", destacada: false, canjes: [6, 7, 8, 7, 9, 11, 10] }
        ];
    }

    cargar() {
        let datos = null;
        try {
            datos = JSON.parse(localStorage.getItem(this.clave));
        } catch (e) {
            datos = null;
        }
        if (!Array.isArray(datos) || datos.length === 0) {
            datos = GestorPromociones.datosIniciales();
        }
        this.promociones = datos.map(function (d) { return new Promocion(d); });
    }

    guardar() {
        try {
            localStorage.setItem(this.clave, JSON.stringify(this.promociones.map(function (p) { return p.aObjeto(); })));
        } catch (e) { /* almacenamiento no disponible: los cambios duran hasta recargar */ }
    }

    restaurar() {
        this.promociones = GestorPromociones.datosIniciales().map(function (d) { return new Promocion(d); });
        this.guardar();
    }

    siguienteId() {
        let mayor = 0;
        this.promociones.forEach(function (p) {
            if (p.id > mayor) {
                mayor = p.id;
            }
        });
        return mayor + 1;
    }

    // ---------- CRUD: INSERTAR ----------
    insertar(datos) {
        datos.id = this.siguienteId();
        datos.canjes = [0, 0, 0, 0, 0, 0, 0];
        const nueva = new Promocion(datos);
        this.promociones.push(nueva);
        this.guardar();
        return nueva;
    }

    // ---------- CRUD: BUSCAR ----------
    buscarPorId(id) {
        for (let i = 0; i < this.promociones.length; i++) {
            if (this.promociones[i].id === Number(id)) {
                return this.promociones[i];
            }
        }
        return null;
    }

    // Filtra por texto (título o descripción) y por categoría
    buscar(texto, categoria) {
        const t = (texto || "").trim().toLowerCase();
        return this.promociones.filter(function (p) {
            const coincideTexto = t === "" || p.titulo.toLowerCase().indexOf(t) !== -1 ||
                p.descripcion.toLowerCase().indexOf(t) !== -1 ||
                p.nombreCategoria().toLowerCase().indexOf(t) !== -1;
            const coincideCategoria = !categoria || categoria === "todas" || p.categoria === categoria;
            return coincideTexto && coincideCategoria;
        });
    }

    // ---------- CRUD: EDITAR ----------
    editar(id, datos) {
        const promo = this.buscarPorId(id);
        if (!promo) {
            return false;
        }
        datos.id = promo.id;
        datos.canjes = promo.canjes;               // los canjes no se editan
        const indice = this.promociones.indexOf(promo);
        this.promociones[indice] = new Promocion(datos);
        this.guardar();
        return true;
    }

    // ---------- CRUD: ELIMINAR ----------
    eliminar(id) {
        const promo = this.buscarPorId(id);
        if (!promo) {
            return false;
        }
        this.promociones.splice(this.promociones.indexOf(promo), 1);
        this.guardar();
        return true;
    }

    // ---------- CRUD: ORDENAR (switch-case según el criterio) ----------
    ordenar(lista, criterio) {
        const copia = lista.slice();
        switch (criterio) {
            case "titulo":
                copia.sort(function (a, b) { return a.titulo.localeCompare(b.titulo, "es"); });
                break;
            case "bono":
                copia.sort(function (a, b) { return b.bono - a.bono; });
                break;
            case "vigencia":
                copia.sort(function (a, b) { return a.diasRestantes() - b.diasRestantes(); });
                break;
            case "canjes":
                copia.sort(function (a, b) { return b.totalCanjes() - a.totalCanjes(); });
                break;
            default: // destacadas primero
                copia.sort(function (a, b) { return Number(b.destacada) - Number(a.destacada); });
        }
        return copia;
    }

    // ---------- PUNTO (q): MATRIZ 2D [promoción][día] ----------
    matrizCanjes() {
        const matriz = [];
        for (let f = 0; f < this.promociones.length; f++) {
            matriz[f] = [];
            for (let c = 0; c < this.DIAS.length; c++) {
                matriz[f][c] = this.promociones[f].canjes[c];
            }
        }
        return matriz;
    }

    // Suma de cada columna de la matriz (for anidados)
    totalesPorDia() {
        const matriz = this.matrizCanjes();
        const totales = new Array(this.DIAS.length).fill(0);
        for (let f = 0; f < matriz.length; f++) {
            for (let c = 0; c < matriz[f].length; c++) {
                totales[c] += matriz[f][c];
            }
        }
        return totales;
    }

    totalGeneral() {
        return this.totalesPorDia().reduce(function (a, b) { return a + b; }, 0);
    }

    diaConMasCanjes() {
        const totales = this.totalesPorDia();
        let mejor = 0;
        for (let c = 1; c < totales.length; c++) {
            if (totales[c] > totales[mejor]) {
                mejor = c;
            }
        }
        return this.DIAS[mejor];
    }

    promocionMasCanjeada() {
        let mejor = null;
        this.promociones.forEach(function (p) {
            if (mejor === null || p.totalCanjes() > mejor.totalCanjes()) {
                mejor = p;
            }
        });
        return mejor;
    }

    // Registra un canje hoy: suma 1 en la celda [promoción][día de hoy]
    registrarCanje(id) {
        const promo = this.buscarPorId(id);
        if (!promo) {
            return;
        }
        const dia = (new Date().getDay() + 6) % 7; // 0 = lunes ... 6 = domingo
        promo.canjes[dia]++;
        this.guardar();
    }
}

/* ---------------------------------------------------------------------
   INTERFAZ DE LA PÁGINA (mostrar, formularios y eventos)
   --------------------------------------------------------------------- */
(function () {
    "use strict";

    const contenedor = document.getElementById("catalogo-promos");
    if (!contenedor) {
        return; // solo en Main/promociones.html
    }

    const gestor = new GestorPromociones("royal-promociones");
    gestor.cargar();

    const CLAVE_ADMIN = "royal2026";
    const IMAGENES = ["MainImg.jpg", "Bingo.jpg", "Deportes.jpg", "Carreras.jpg", "Promociones.jpg"];
    const ICONOS = { bingo: "bola-bingo", deportes: "balon", carreras: "caballo", general: "regalo" };
    let modoAdmin = false;

    const $ = function (id) { return document.getElementById(id); };
    const soles = function (n) { return "S/ " + n.toFixed(2); };
    const escapar = function (t) {
        return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    };

    function avisar(texto) {
        if (window.Royal) { Royal.notificar(texto); }
    }

    function modal(id, titulo, contenido, botones) {
        const anterior = document.getElementById(id);
        if (anterior) { anterior.remove(); }
        Royal.crearModal({ id: id, titulo: titulo, icono: "../IMG/ICONOS/regalo.svg", contenido: contenido, botones: botones });
        Royal.abrirModal(id);
    }

    // ---------- CRUD: MOSTRAR (tarjetas) ----------
    function mostrar() {
        const lista = gestor.ordenar(gestor.buscar($("buscar-promo").value, $("filtro-categoria").value), $("orden-promo").value);
        contenedor.innerHTML = "";
        lista.forEach(function (p) {
            const tarjeta = document.createElement("article");
            tarjeta.className = "tarjeta tarjeta-imagen promo-item" + (p.estaVigente() ? "" : " promo-vencida");
            tarjeta.innerHTML =
                "<img src='../IMG/" + escapar(p.imagen) + "' alt='" + escapar(p.titulo) + "'>" +
                "<div class='cuerpo'>" +
                "<div class='promo-etiquetas'><span class='insignia'><img src='../IMG/ICONOS/" + ICONOS[p.categoria] + ".svg' alt=''>" + p.nombreCategoria() + "</span>" +
                (p.destacada ? "<span class='insignia insignia-roja'>&#9733; Destacada</span>" : "") + "</div>" +
                "<h3>" + escapar(p.titulo) + "</h3>" +
                "<p>" + escapar(p.descripcion) + "</p>" +
                "<div class='promo-datos'><div><span>Bono</span><strong>" + p.bono + "%</strong></div>" +
                "<div><span>Máximo</span><strong>" + soles(p.maximo) + "</strong></div>" +
                "<div><span>Vigencia</span><strong class='" + (p.diasRestantes() <= 1 ? "urgente" : "") + "'>" + p.textoVigencia() + "</strong></div></div>" +
                "<p class='promo-requisito'>Requisito: " + escapar(p.requisito) + "</p>" +
                "<div class='promo-acciones'>" +
                (p.estaVigente() ? "<button type='button' class='boton-dorado' data-accion='usar' data-id='" + p.id + "'>Calcular mi bono</button>" : "<span class='texto-tenue'>Promoción finalizada</span>") +
                (modoAdmin ? "<button type='button' class='boton' data-accion='editar' data-id='" + p.id + "'>Editar</button>" +
                    "<button type='button' class='boton boton-peligro' data-accion='eliminar' data-id='" + p.id + "'>Eliminar</button>" : "") +
                "</div></div>";
            contenedor.appendChild(tarjeta);
        });
        if (lista.length === 0) {
            contenedor.innerHTML = "<p class='texto-centro texto-tenue sin-resultados'>No encontramos promociones con esos filtros.</p>";
        }
        $("contador-promos").textContent = "Mostrando " + lista.length + " de " + gestor.promociones.length + " promociones";
        mostrarTablaCondiciones();
        if (modoAdmin) {
            mostrarRendimiento();
        }
    }

    // Tabla "Condiciones": también se genera desde el arreglo de objetos
    function mostrarTablaCondiciones() {
        const cuerpo = $("tabla-condiciones");
        if (!cuerpo) { return; }
        cuerpo.innerHTML = "";
        gestor.ordenar(gestor.promociones, "vigencia").forEach(function (p) {
            const tr = document.createElement("tr");
            tr.innerHTML = "<th scope='row'>" + escapar(p.titulo) + "</th><td>" + p.bono + "% (hasta " + soles(p.maximo) + ")</td><td>" +
                p.textoVigencia() + "</td><td>" + escapar(p.requisito) + "</td>";
            cuerpo.appendChild(tr);
        });
    }

    // ---------- Panel del administrador: matriz de canjes ----------
    function mostrarRendimiento() {
        const tabla = $("tabla-rendimiento");
        const matriz = gestor.matrizCanjes();
        const totalesDia = gestor.totalesPorDia();
        let html = "<thead><tr><th>Promoción</th>";
        gestor.DIAS.forEach(function (d) { html += "<th>" + d + "</th>"; });
        html += "<th>Total</th><th>Promedio</th></tr></thead><tbody>";
        for (let f = 0; f < matriz.length; f++) {
            const p = gestor.promociones[f];
            html += "<tr><th scope='row'>" + escapar(p.titulo) + "</th>";
            for (let c = 0; c < matriz[f].length; c++) {
                html += "<td>" + matriz[f][c] + "</td>";
            }
            html += "<td class='total'>" + p.totalCanjes() + "</td><td>" + p.promedioCanjes().toFixed(1) + "</td></tr>";
        }
        html += "</tbody><tfoot><tr><th scope='row'>Total por día</th>";
        totalesDia.forEach(function (t) { html += "<td>" + t + "</td>"; });
        html += "<td class='total'>" + gestor.totalGeneral() + "</td><td>" + (gestor.totalGeneral() / 7).toFixed(1) + "</td></tr></tfoot>";
        tabla.innerHTML = html;

        const top = gestor.promocionMasCanjeada();
        const vigentes = gestor.promociones.filter(function (p) { return p.estaVigente(); }).length;
        $("resumen-admin").innerHTML =
            "<div><span>Promociones</span><strong>" + gestor.promociones.length + "</strong></div>" +
            "<div><span>Vigentes</span><strong>" + vigentes + "</strong></div>" +
            "<div><span>Canjes de la semana</span><strong>" + gestor.totalGeneral() + "</strong></div>" +
            "<div><span>Día con más canjes</span><strong>" + gestor.diaConMasCanjes() + "</strong></div>" +
            "<div><span>Más usada</span><strong>" + (top ? escapar(top.titulo) : "-") + "</strong></div>";
    }

    // ---------- Formulario de insertar / editar ----------
    function htmlFormulario(p) {
        const hoy = GestorPromociones.fechaEnDias(0);
        let opcionesImg = "";
        IMAGENES.forEach(function (img) {
            opcionesImg += "<option value='" + img + "'" + (p && p.imagen === img ? " selected" : "") + ">" + img.replace(".jpg", "").replace("MainImg", "Sala principal") + "</option>";
        });
        const v = function (campo, defecto) { return p ? escapar(p[campo]) : defecto; };
        const sel = function (valor) { return p && p.categoria === valor ? " selected" : ""; };
        return "<form id='form-promo' class='form-promo' novalidate>" +
            "<div class='grupo-campo'><label for='p-titulo'>Título *</label><input type='text' id='p-titulo' maxlength='40' value='" + v("titulo", "") + "'></div>" +
            "<div class='form-promo-fila'><div class='grupo-campo'><label for='p-categoria'>Categoría *</label><select id='p-categoria'>" +
            "<option value=''>Elige...</option><option value='bingo'" + sel("bingo") + ">Bingo</option><option value='deportes'" + sel("deportes") + ">Deportes</option>" +
            "<option value='carreras'" + sel("carreras") + ">Carreras</option><option value='general'" + sel("general") + ">General</option></select></div>" +
            "<div class='grupo-campo'><label for='p-imagen'>Imagen</label><select id='p-imagen'>" + opcionesImg + "</select></div></div>" +
            "<div class='grupo-campo'><label for='p-descripcion'>Descripción *</label><textarea id='p-descripcion' rows='2' maxlength='120'>" + v("descripcion", "") + "</textarea></div>" +
            "<div class='form-promo-fila'><div class='grupo-campo'><label for='p-bono'>Bono (%) *</label><input type='number' id='p-bono' min='1' max='200' value='" + v("bono", "") + "'></div>" +
            "<div class='grupo-campo'><label for='p-maximo'>Máximo (S/) *</label><input type='number' id='p-maximo' min='1' max='5000' value='" + v("maximo", "") + "'></div></div>" +
            "<div class='form-promo-fila'><div class='grupo-campo'><label for='p-requisito'>Requisito *</label><input type='text' id='p-requisito' maxlength='40' value='" + v("requisito", "") + "'></div>" +
            "<div class='grupo-campo'><label for='p-fin'>Vigente hasta *</label><input type='date' id='p-fin' min='" + hoy + "' value='" + v("fin", "") + "'></div></div>" +
            "<label class='opcion'><input type='checkbox' id='p-destacada'" + (p && p.destacada ? " checked" : "") + "> Mostrar como destacada</label>" +
            "</form>";
    }

    // Valida y devuelve los datos del formulario (o null si hay errores)
    function leerFormulario(esNueva) {
        const form = $("form-promo");
        form.querySelectorAll(".mensaje-error").forEach(function (e) { e.remove(); });
        form.querySelectorAll(".campo-error").forEach(function (e) { e.classList.remove("campo-error"); });
        const datos = {
            titulo: $("p-titulo").value.trim(),
            categoria: $("p-categoria").value,
            imagen: $("p-imagen").value,
            descripcion: $("p-descripcion").value.trim(),
            bono: parseFloat($("p-bono").value),
            maximo: parseFloat($("p-maximo").value),
            requisito: $("p-requisito").value.trim(),
            fin: $("p-fin").value,
            destacada: $("p-destacada").checked
        };
        const reglas = [
            ["p-titulo", datos.titulo.length >= 4, "Escribe un título de al menos 4 letras."],
            ["p-categoria", datos.categoria !== "", "Elige una categoría."],
            ["p-descripcion", datos.descripcion.length >= 10, "Describe la promoción (mínimo 10 caracteres)."],
            ["p-bono", datos.bono >= 1 && datos.bono <= 200, "El bono debe estar entre 1% y 200%."],
            ["p-maximo", datos.maximo >= 1 && datos.maximo <= 5000, "El máximo debe estar entre S/ 1 y S/ 5 000."],
            ["p-requisito", datos.requisito.length >= 3, "Indica el requisito."],
            ["p-fin", datos.fin !== "" && (!esNueva || datos.fin >= GestorPromociones.fechaEnDias(0)), "Elige una fecha de hoy en adelante."]
        ];
        let valido = true;
        reglas.forEach(function (r) {
            if (!r[1]) {
                valido = false;
                const campo = $(r[0]);
                campo.classList.add("campo-error");
                const span = document.createElement("span");
                span.className = "mensaje-error";
                span.textContent = r[2];
                campo.closest(".grupo-campo").appendChild(span);
            }
        });
        // Título repetido (búsqueda en el arreglo)
        const repetida = gestor.promociones.some(function (p) {
            return p.titulo.toLowerCase() === datos.titulo.toLowerCase() && (esNueva || p.id !== editandoId);
        });
        if (valido && repetida) {
            valido = false;
            $("p-titulo").classList.add("campo-error");
            const span = document.createElement("span");
            span.className = "mensaje-error";
            span.textContent = "Ya existe una promoción con ese título.";
            $("p-titulo").closest(".grupo-campo").appendChild(span);
        }
        return valido ? datos : null;
    }

    let editandoId = null;

    function abrirFormulario(id) {
        const promo = id ? gestor.buscarPorId(id) : null;
        editandoId = promo ? promo.id : null;
        modal("modal-form-promo", promo ? "Editar promoción" : "Nueva promoción", htmlFormulario(promo), [
            { texto: "Cancelar", clase: "boton", accion: function () { Royal.cerrarModal("modal-form-promo"); } },
            { texto: promo ? "Guardar cambios" : "Crear promoción", clase: "boton-dorado", accion: function () {
                const datos = leerFormulario(!promo);
                if (!datos) { return; }
                if (promo) {
                    gestor.editar(promo.id, datos);
                    avisar("Promoción actualizada");
                } else {
                    gestor.insertar(datos);
                    avisar("Promoción creada");
                }
                Royal.cerrarModal("modal-form-promo");
                mostrar();
            } }
        ]);
    }

    // Cliente: calcula su bono con el método calcularBono() del objeto
    function abrirCalculadora(id) {
        const p = gestor.buscarPorId(id);
        if (!p) { return; }
        modal("modal-usar-promo", p.titulo,
            "<p>" + escapar(p.descripcion) + "</p>" +
            "<div class='grupo-campo'><label for='monto-promo'>¿Cuánto vas a depositar o apostar? (S/)</label>" +
            "<input type='number' id='monto-promo' min='1' max='5000' value='100'></div>" +
            "<div class='resumen-apuesta'><div><span>Bono</span><strong>" + p.bono + "%</strong></div>" +
            "<div><span>Recibes</span><strong id='bono-calculado'>" + soles(p.calcularBono(100)) + "</strong></div>" +
            "<div><span>Total para jugar</span><strong id='total-calculado'>" + soles(100 + p.calcularBono(100)) + "</strong></div></div>" +
            "<p class='texto-tenue'>Bono máximo: " + soles(p.maximo) + ". Requisito: " + escapar(p.requisito) + ".</p>",
            [{ texto: "Activar promoción", clase: "boton-dorado", accion: function () {
                const monto = parseFloat($("monto-promo").value) || 0;
                if (monto < 1) {
                    avisar("Ingresa un monto válido");
                    return;
                }
                gestor.registrarCanje(p.id);
                Royal.cerrarModal("modal-usar-promo");
                avisar("¡Promoción activada! Recibirás " + soles(p.calcularBono(monto)) + " de bono");
                mostrar();
            } }]);
        $("monto-promo").addEventListener("input", function () {
            const monto = parseFloat(this.value) || 0;
            $("bono-calculado").textContent = soles(p.calcularBono(monto));
            $("total-calculado").textContent = soles(monto + p.calcularBono(monto));
        });
    }

    function cambiarModoAdmin() {
        if (!modoAdmin) {
            const clave = prompt("Clave de administrador:");
            if (clave === null) { return; }
            if (clave !== CLAVE_ADMIN) {
                alert("Clave incorrecta.");
                return;
            }
        }
        modoAdmin = !modoAdmin;
        $("panel-admin").hidden = !modoAdmin;
        $("boton-admin").textContent = modoAdmin ? "Salir del modo administrador" : "Acceso administrador";
        avisar(modoAdmin ? "Modo administrador activado" : "Modo administrador desactivado");
        mostrar();
    }

    // ---------- Eventos ----------
    ["buscar-promo", "filtro-categoria", "orden-promo"].forEach(function (id) {
        $(id).addEventListener("input", mostrar);
        $(id).addEventListener("change", mostrar);
    });
    $("boton-admin").addEventListener("click", cambiarModoAdmin);
    $("boton-nueva-promo").addEventListener("click", function () { abrirFormulario(null); });
    $("boton-restaurar-promos").addEventListener("click", function () {
        if (confirm("¿Restaurar las promociones originales? Se perderán los cambios.")) {
            gestor.restaurar();
            avisar("Promociones restauradas");
            mostrar();
        }
    });
    contenedor.addEventListener("click", function (evento) {
        const boton = evento.target.closest("[data-accion]");
        if (!boton) { return; }
        const id = Number(boton.getAttribute("data-id"));
        switch (boton.getAttribute("data-accion")) {
            case "usar":
                abrirCalculadora(id);
                break;
            case "editar":
                abrirFormulario(id);
                break;
            case "eliminar": {
                const p = gestor.buscarPorId(id);
                if (p && confirm("¿Eliminar la promoción \"" + p.titulo + "\"?")) {
                    gestor.eliminar(id);
                    avisar("Promoción eliminada");
                    mostrar();
                }
                break;
            }
        }
    });

    mostrar();
})();
