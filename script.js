// =========================
// VARIABLES Y SELECTORES
// =========================
const formularioTarea = document.getElementById("formularioTarea");
const inputTitulo = document.getElementById("titulo");
const inputRamo = document.getElementById("ramo");
const inputFechaLimite = document.getElementById("fechaLimite");
const selectPrioridad = document.getElementById("prioridad");
const inputDescripcion = document.getElementById("descripcion");
const listaRamos = document.getElementById("listaRamos");

const errorTitulo = document.getElementById("errorTitulo");
const errorRamo = document.getElementById("errorRamo");
const errorFecha = document.getElementById("errorFecha");
const errorPrioridad = document.getElementById("errorPrioridad");
const errorDescripcion = document.getElementById("errorDescripcion");

const buscador = document.getElementById("buscador");
const filtroEstado = document.getElementById("filtroEstado");
const filtroPrioridad = document.getElementById("filtroPrioridad");
const filtroRamo = document.getElementById("filtroRamo");
const btnLimpiarFiltros = document.getElementById("btnLimpiarFiltros");

const contenedorTareas = document.getElementById("contenedorTareas");
const mensajeSinTareas = document.getElementById("mensajeSinTareas");
const mensajeEdicion = document.getElementById("mensajeEdicion");
const btnGuardarTarea = document.getElementById("btnGuardarTarea");
const btnCancelarEdicion = document.getElementById("btnCancelarEdicion");

const totalTareas = document.getElementById("totalTareas");
const tareasPendientes = document.getElementById("tareasPendientes");
const tareasCompletadas = document.getElementById("tareasCompletadas");
const tareasEliminadas = document.getElementById("tareasEliminadas");
const anioActual = document.getElementById("anioActual");

const cardActivas = document.getElementById("cardActivas");
const cardPendientes = document.getElementById("cardPendientes");
const cardCompletadas = document.getElementById("cardCompletadas");
const cardEliminadas = document.getElementById("cardEliminadas");
const seccionTareas = document.getElementById("seccion-tareas");

const REGEX_TITULO = /^[A-ZÁÉÍÓÚÑ0-9][A-ZÁÉÍÓÚÑ0-9\s.,:;()¡!¿?_-]{2,49}$/;
const REGEX_RAMO = /^[A-ZÁÉÍÓÚÑ0-9][A-ZÁÉÍÓÚÑ0-9\s&._-]{2,29}$/;
const REGEX_DESCRIPCION = /^[A-Za-zÁÉÍÓÚáéíóúÑñ0-9\s.,:;()¡!¿?_-]{5,150}$/;

let tareas = [];
let tareaEnEdicionId = null;


// =========================
// FUNCIONES GENERALES
// =========================
function obtenerFechaHoy() {
  const hoy = new Date();
  const anio = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}

function generarIdUnico() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function normalizarEspacios(texto) {
  return texto.replace(/\s+/g, " ").trim();
}

function sanitizarTexto(texto) {
  return normalizarEspacios(texto)
    .replace(/&/g, "&amp;")
    .replace(/[<>"'`]/g, "");
}

function sanitizarTextoMayuscula(texto) {
  return sanitizarTexto(texto).toUpperCase();
}

function limpiarMensajesError() {
  errorTitulo.textContent = "";
  errorRamo.textContent = "";
  errorFecha.textContent = "";
  errorPrioridad.textContent = "";
  errorDescripcion.textContent = "";

  [
    inputTitulo,
    inputRamo,
    inputFechaLimite,
    selectPrioridad,
    inputDescripcion
  ].forEach((campo) => {
    campo.classList.remove("campo-invalido");
  });
}

function mostrarError(campo, elementoError, mensaje) {
  campo.classList.add("campo-invalido");
  elementoError.textContent = mensaje;
}

function guardarEnLocalStorage() {
  localStorage.setItem("misTareas", JSON.stringify(tareas));
}

function cargarDesdeLocalStorage() {
  const tareasGuardadas = localStorage.getItem("misTareas");

  if (!tareasGuardadas) {
    tareas = [];
    return;
  }

  try {
    const datosParseados = JSON.parse(tareasGuardadas);
    tareas = Array.isArray(datosParseados)
      ? datosParseados.map((tarea) => ({
          ...tarea,
          eliminada: Boolean(tarea.eliminada)
        }))
      : [];
  } catch (error) {
    tareas = [];
  }
}

function limpiarFormulario() {
  formularioTarea.reset();
  limpiarMensajesError();
  inputFechaLimite.min = obtenerFechaHoy();
}

function actualizarAnioFooter() {
  anioActual.textContent = new Date().getFullYear();
}

function formatearFechaVisual(fechaISO) {
  const [anio, mes, dia] = fechaISO.split("-");
  return `${dia}/${mes}/${anio}`;
}

function obtenerClasePrioridad(prioridad) {
  if (prioridad === "Alta") {
    return "prioridad-alta";
  }

  if (prioridad === "Media") {
    return "prioridad-media";
  }

  return "prioridad-baja";
}

function obtenerClaseEstado(tarea) {
  if (tarea.eliminada) {
    return "estado-eliminada";
  }

  if (tarea.estado === "Completada") {
    return "estado-completada";
  }

  return "estado-pendiente";
}

function obtenerTextoEstado(tarea) {
  return tarea.eliminada ? "Eliminada" : tarea.estado;
}

function transformarAMayusculasEnVivo(campo) {
  campo.value = campo.value.toUpperCase();
}


// =========================
// VALIDACIÓN DEL FORMULARIO
// =========================
// Asistencia IA: se combinó HTML5 con JavaScript para reforzar
// validaciones, sanitización y estructura del código.
function validarFormulario() {
  limpiarMensajesError();

  let esValido = true;

  const titulo = sanitizarTextoMayuscula(inputTitulo.value);
  const ramo = sanitizarTextoMayuscula(inputRamo.value);
  const fechaLimite = inputFechaLimite.value;
  const prioridad = selectPrioridad.value;
  const descripcion = sanitizarTexto(inputDescripcion.value);

  const hoy = obtenerFechaHoy();

  if (!inputTitulo.checkValidity() || titulo === "") {
    mostrarError(inputTitulo, errorTitulo, "El título es obligatorio y debe tener entre 3 y 50 caracteres.");
    esValido = false;
  } else if (!REGEX_TITULO.test(titulo)) {
    mostrarError(
      inputTitulo,
      errorTitulo,
      "El título solo puede contener letras, números, espacios y signos de puntuación simples."
    );
    esValido = false;
  }

  if (!inputRamo.checkValidity() || ramo === "") {
    mostrarError(inputRamo, errorRamo, "El ramo es obligatorio y debe tener entre 3 y 30 caracteres.");
    esValido = false;
  } else if (!REGEX_RAMO.test(ramo)) {
    mostrarError(
      inputRamo,
      errorRamo,
      "El ramo solo puede contener letras, números, espacios, punto, guion o guion bajo."
    );
    esValido = false;
  }

  if (!inputFechaLimite.checkValidity()) {
    mostrarError(inputFechaLimite, errorFecha, "La fecha límite es obligatoria.");
    esValido = false;
  } else if (fechaLimite < hoy) {
    mostrarError(inputFechaLimite, errorFecha, "La fecha no puede ser anterior al día actual.");
    esValido = false;
  }

  if (!selectPrioridad.checkValidity()) {
    mostrarError(selectPrioridad, errorPrioridad, "Debes seleccionar una prioridad.");
    esValido = false;
  }

  if (!inputDescripcion.checkValidity() || descripcion === "") {
    mostrarError(
      inputDescripcion,
      errorDescripcion,
      "La descripción es obligatoria y debe tener entre 5 y 150 caracteres."
    );
    esValido = false;
  } else if (!REGEX_DESCRIPCION.test(descripcion)) {
    mostrarError(
      inputDescripcion,
      errorDescripcion,
      "La descripción contiene caracteres no permitidos."
    );
    esValido = false;
  }

  return esValido;
}


// =========================
// DATOS DEL FORMULARIO
// =========================
function obtenerDatosFormulario() {
  return {
    titulo: sanitizarTextoMayuscula(inputTitulo.value),
    ramo: sanitizarTextoMayuscula(inputRamo.value),
    fechaLimite: inputFechaLimite.value,
    prioridad: selectPrioridad.value,
    descripcion: sanitizarTexto(inputDescripcion.value)
  };
}

function crearTarea(datosTarea) {
  const nuevaTarea = {
    id: generarIdUnico(),
    ...datosTarea,
    estado: "Pendiente",
    eliminada: false
  };

  tareas.push(nuevaTarea);
  guardarEnLocalStorage();
}

function actualizarTarea(id, datosTarea) {
  tareas = tareas.map((tarea) => {
    if (tarea.id === id) {
      return {
        ...tarea,
        ...datosTarea
      };
    }

    return tarea;
  });

  guardarEnLocalStorage();
}


// =========================
// MODO EDICIÓN
// =========================
function activarModoEdicion() {
  mensajeEdicion.classList.remove("d-none");
  btnCancelarEdicion.classList.remove("d-none");
  btnGuardarTarea.textContent = "Guardar cambios";
}

function desactivarModoEdicion() {
  tareaEnEdicionId = null;
  mensajeEdicion.classList.add("d-none");
  btnCancelarEdicion.classList.add("d-none");
  btnGuardarTarea.textContent = "Agregar tarea";
  limpiarFormulario();
}

function cargarTareaEnFormulario(id) {
  const tarea = tareas.find((item) => item.id === id);

  if (!tarea) {
    return;
  }

  tareaEnEdicionId = id;
  inputTitulo.value = tarea.titulo;
  inputRamo.value = tarea.ramo;
  inputFechaLimite.value = tarea.fechaLimite;
  selectPrioridad.value = tarea.prioridad;
  inputDescripcion.value = tarea.descripcion;

  activarModoEdicion();
  limpiarMensajesError();
  formularioTarea.scrollIntoView({ behavior: "smooth", block: "start" });
}


// =========================
// FILTROS Y BÚSQUEDA
// =========================
function obtenerTareasFiltradas() {
  const textoBusqueda = buscador.value.trim().toLowerCase();
  const estadoSeleccionado = filtroEstado.value;
  const prioridadSeleccionada = filtroPrioridad.value;
  const ramoSeleccionado = filtroRamo.value;

  return tareas
    .filter((tarea) => {
      const coincideBusqueda =
        tarea.titulo.toLowerCase().includes(textoBusqueda) ||
        tarea.ramo.toLowerCase().includes(textoBusqueda) ||
        tarea.descripcion.toLowerCase().includes(textoBusqueda);

      let coincideEstado = false;

      if (estadoSeleccionado === "Activas") {
        coincideEstado = !tarea.eliminada;
      } else if (estadoSeleccionado === "Eliminada") {
        coincideEstado = tarea.eliminada;
      } else {
        coincideEstado = !tarea.eliminada && tarea.estado === estadoSeleccionado;
      }

      const coincidePrioridad =
        prioridadSeleccionada === "Todas" || tarea.prioridad === prioridadSeleccionada;

      const coincideRamo =
        ramoSeleccionado === "Todos" || tarea.ramo === ramoSeleccionado;

      return coincideBusqueda && coincideEstado && coincidePrioridad && coincideRamo;
    })
    .sort((a, b) => new Date(a.fechaLimite) - new Date(b.fechaLimite));
}

function obtenerRamosDisponibles() {
  return [...new Set(tareas.map((tarea) => tarea.ramo))].sort();
}

function actualizarOpcionesFiltroRamo() {
  const valorActual = filtroRamo.value;
  const ramosUnicos = [...new Set(tareas.map((tarea) => tarea.ramo))].sort();

  filtroRamo.replaceChildren();

  const opcionTodos = document.createElement("option");
  opcionTodos.value = "Todos";
  opcionTodos.textContent = "Todos";
  filtroRamo.appendChild(opcionTodos);

  ramosUnicos.forEach((ramo) => {
    const opcion = document.createElement("option");
    opcion.value = ramo;
    opcion.textContent = ramo;
    filtroRamo.appendChild(opcion);
  });

  const existeValorActual = ramosUnicos.includes(valorActual) || valorActual === "Todos";
  filtroRamo.value = existeValorActual ? valorActual : "Todos";
}

function actualizarDatalistRamos() {
  const ramosDisponibles = obtenerRamosDisponibles();
  listaRamos.replaceChildren();

  ramosDisponibles.forEach((ramo) => {
    const opcion = document.createElement("option");
    opcion.value = ramo;
    listaRamos.appendChild(opcion);
  });
}

function limpiarFiltros() {
  buscador.value = "";
  filtroEstado.value = "Activas";
  filtroPrioridad.value = "Todas";
  filtroRamo.value = "Todos";

  renderizarTareas();
}

function aplicarFiltroDesdeResumen(valorEstado) {
  filtroEstado.value = valorEstado;
  renderizarTareas();
  seccionTareas.scrollIntoView({ behavior: "smooth", block: "start" });
}

function actualizarResumenActivo() {
  [cardActivas, cardPendientes, cardCompletadas, cardEliminadas].forEach((card) => {
    card.classList.remove("activa-resumen");
  });

  if (filtroEstado.value === "Activas") {
    cardActivas.classList.add("activa-resumen");
  } else if (filtroEstado.value === "Pendiente") {
    cardPendientes.classList.add("activa-resumen");
  } else if (filtroEstado.value === "Completada") {
    cardCompletadas.classList.add("activa-resumen");
  } else if (filtroEstado.value === "Eliminada") {
    cardEliminadas.classList.add("activa-resumen");
  }
}


// =========================
// CONTADORES Y MENSAJE VACÍO
// =========================
function actualizarContadores() {
  const tareasActivas = tareas.filter((tarea) => !tarea.eliminada);
  const cantidadPendientes = tareasActivas.filter((tarea) => tarea.estado === "Pendiente").length;
  const cantidadCompletadas = tareasActivas.filter((tarea) => tarea.estado === "Completada").length;
  const cantidadEliminadas = tareas.filter((tarea) => tarea.eliminada).length;

  totalTareas.textContent = tareasActivas.length;
  tareasPendientes.textContent = cantidadPendientes;
  tareasCompletadas.textContent = cantidadCompletadas;
  tareasEliminadas.textContent = cantidadEliminadas;
}

function actualizarMensajeVacio(lista) {
  if (tareas.length === 0) {
    mensajeSinTareas.textContent = "No hay tareas registradas todavía.";
    mensajeSinTareas.style.display = "block";
    return;
  }

  if (lista.length === 0) {
    if (filtroEstado.value === "Eliminada") {
      mensajeSinTareas.textContent = "No hay tareas eliminadas para mostrar.";
    } else {
      mensajeSinTareas.textContent = "No se encontraron tareas con los filtros seleccionados.";
    }

    mensajeSinTareas.style.display = "block";
    return;
  }

  mensajeSinTareas.style.display = "none";
}


// =========================
// CREACIÓN DE TARJETAS
// =========================
// Asistencia IA: se reforzó el renderizado seguro usando createElement
// y textContent, evitando insertar HTML dinámico del usuario.
function crearElementoTexto(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

function crearTarjetaTarea(tarea) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta-tarea";

  if (tarea.eliminada) {
    tarjeta.classList.add("eliminada");
  } else if (tarea.estado === "Completada") {
    tarjeta.classList.add("completada");
  }

  const titulo = crearElementoTexto("h3", "titulo-tarea", tarea.titulo);

  const infoRamo = document.createElement("p");
  infoRamo.className = "info-tarea";

  const textoRamo = document.createElement("span");
  textoRamo.className = "texto-destacado";
  textoRamo.textContent = "Ramo: ";

  const valorRamo = document.createElement("span");
  valorRamo.textContent = tarea.ramo;

  infoRamo.appendChild(textoRamo);
  infoRamo.appendChild(valorRamo);

  const infoFecha = document.createElement("p");
  infoFecha.className = "info-tarea";

  const textoFecha = document.createElement("span");
  textoFecha.className = "texto-destacado";
  textoFecha.textContent = "Fecha límite: ";

  const valorFecha = document.createElement("span");
  valorFecha.textContent = formatearFechaVisual(tarea.fechaLimite);

  infoFecha.appendChild(textoFecha);
  infoFecha.appendChild(valorFecha);

  const descripcion = crearElementoTexto("p", "descripcion-tarea", tarea.descripcion);

  const contenedorEtiquetas = document.createElement("div");
  contenedorEtiquetas.className = "contenedor-etiquetas";

  const etiquetaPrioridad = document.createElement("span");
  etiquetaPrioridad.className = `etiqueta ${obtenerClasePrioridad(tarea.prioridad)}`;
  etiquetaPrioridad.textContent = `Prioridad: ${tarea.prioridad}`;

  const etiquetaEstado = document.createElement("span");
  etiquetaEstado.className = `etiqueta ${obtenerClaseEstado(tarea)}`;
  etiquetaEstado.textContent = `Estado: ${obtenerTextoEstado(tarea)}`;

  contenedorEtiquetas.appendChild(etiquetaPrioridad);
  contenedorEtiquetas.appendChild(etiquetaEstado);

  const acciones = document.createElement("div");
  acciones.className = "acciones-tarea";

  const botonEstado = document.createElement("button");
  botonEstado.type = "button";
  botonEstado.className = "boton-estado";
  botonEstado.textContent = tarea.eliminada
    ? "Restaurar"
    : tarea.estado === "Pendiente"
      ? "Marcar completada"
      : "Marcar pendiente";

  botonEstado.addEventListener("click", () => {
    alternarEstadoORecuperar(tarea.id);
  });

  const botonEditar = document.createElement("button");
  botonEditar.type = "button";
  botonEditar.className = "boton-editar";
  botonEditar.textContent = "Editar";

  botonEditar.addEventListener("click", () => {
    cargarTareaEnFormulario(tarea.id);
  });

  const botonEliminar = document.createElement("button");
  botonEliminar.type = "button";
  botonEliminar.className = "boton-eliminar";
  botonEliminar.textContent = tarea.eliminada ? "Eliminar definitivo" : "Mover a eliminadas";

  botonEliminar.addEventListener("click", () => {
    gestionarEliminacion(tarea.id);
  });

  acciones.appendChild(botonEstado);
  acciones.appendChild(botonEditar);
  acciones.appendChild(botonEliminar);

  tarjeta.appendChild(titulo);
  tarjeta.appendChild(infoRamo);
  tarjeta.appendChild(infoFecha);
  tarjeta.appendChild(descripcion);
  tarjeta.appendChild(contenedorEtiquetas);
  tarjeta.appendChild(acciones);

  return tarjeta;
}


// =========================
// RENDERIZADO
// =========================
function renderizarTareas() {
  const tareasFiltradas = obtenerTareasFiltradas();

  contenedorTareas.replaceChildren();

  tareasFiltradas.forEach((tarea) => {
    const tarjeta = crearTarjetaTarea(tarea);
    contenedorTareas.appendChild(tarjeta);
  });

  actualizarMensajeVacio(tareasFiltradas);
  actualizarContadores();
  actualizarOpcionesFiltroRamo();
  actualizarDatalistRamos();
  actualizarResumenActivo();
}


// =========================
// ESTADO, ELIMINACIÓN Y RESTAURACIÓN
// =========================
// Asistencia IA: eliminación lógica para poder filtrar, restaurar y eliminar definitivamente.
function alternarEstadoORecuperar(id) {
  tareas = tareas.map((tarea) => {
    if (tarea.id !== id) {
      return tarea;
    }

    if (tarea.eliminada) {
      return {
        ...tarea,
        eliminada: false
      };
    }

    return {
      ...tarea,
      estado: tarea.estado === "Pendiente" ? "Completada" : "Pendiente"
    };
  });

  guardarEnLocalStorage();
  renderizarTareas();
}

function gestionarEliminacion(id) {
  const tarea = tareas.find((item) => item.id === id);

  if (!tarea) {
    return;
  }

  if (tarea.eliminada) {
    const confirmarEliminacionDefinitiva = window.confirm(
      "¿Seguro que deseas eliminar definitivamente esta tarea?"
    );

    if (!confirmarEliminacionDefinitiva) {
      return;
    }

    tareas = tareas.filter((item) => item.id !== id);
  } else {
    const confirmarEliminacionLogica = window.confirm(
      "¿Deseas mover esta tarea a eliminadas?"
    );

    if (!confirmarEliminacionLogica) {
      return;
    }

    tareas = tareas.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          eliminada: true
        };
      }

      return item;
    });
  }

  if (tareaEnEdicionId === id) {
    desactivarModoEdicion();
  }

  guardarEnLocalStorage();
  renderizarTareas();
}


// =========================
// EVENTOS
// =========================
formularioTarea.addEventListener("submit", (event) => {
  event.preventDefault();

  const formularioValido = validarFormulario();

  if (!formularioValido) {
    return;
  }

  const datosFormulario = obtenerDatosFormulario();

  if (tareaEnEdicionId !== null) {
    actualizarTarea(tareaEnEdicionId, datosFormulario);
    desactivarModoEdicion();
  } else {
    crearTarea(datosFormulario);
    limpiarFormulario();
  }

  renderizarTareas();
});

btnCancelarEdicion.addEventListener("click", () => {
  desactivarModoEdicion();
});

buscador.addEventListener("input", renderizarTareas);
filtroEstado.addEventListener("change", renderizarTareas);
filtroPrioridad.addEventListener("change", renderizarTareas);
filtroRamo.addEventListener("change", renderizarTareas);
btnLimpiarFiltros.addEventListener("click", limpiarFiltros);

inputTitulo.addEventListener("input", () => {
  transformarAMayusculasEnVivo(inputTitulo);
});

inputRamo.addEventListener("input", () => {
  transformarAMayusculasEnVivo(inputRamo);
});

cardActivas.addEventListener("click", () => {
  aplicarFiltroDesdeResumen("Activas");
});

cardPendientes.addEventListener("click", () => {
  aplicarFiltroDesdeResumen("Pendiente");
});

cardCompletadas.addEventListener("click", () => {
  aplicarFiltroDesdeResumen("Completada");
});

cardEliminadas.addEventListener("click", () => {
  aplicarFiltroDesdeResumen("Eliminada");
});

function activarResumenConTeclado(event, valorEstado) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    aplicarFiltroDesdeResumen(valorEstado);
  }
}

cardActivas.addEventListener("keydown", (event) => {
  activarResumenConTeclado(event, "Activas");
});

cardPendientes.addEventListener("keydown", (event) => {
  activarResumenConTeclado(event, "Pendiente");
});

cardCompletadas.addEventListener("keydown", (event) => {
  activarResumenConTeclado(event, "Completada");
});

cardEliminadas.addEventListener("keydown", (event) => {
  activarResumenConTeclado(event, "Eliminada");
});


// =========================
// INICIALIZACIÓN
// =========================
function inicializarAplicacion() {
  inputFechaLimite.min = obtenerFechaHoy();
  actualizarAnioFooter();
  cargarDesdeLocalStorage();
  actualizarOpcionesFiltroRamo();
  actualizarDatalistRamos();
  renderizarTareas();
}

document.addEventListener("DOMContentLoaded", inicializarAplicacion);