"use strict";

const camposBibliograficos = {
  titulo: "Título",
  autoria: "Autoría",
  revista: "Publicación",
  anio: "Año",
};

const resultadosCatalogo = {
  coincidencia: {
    etiqueta: "Coincidencia bibliográfica",
    mensaje: "El identificador y los metadatos coinciden con el catálogo de prueba. Comprueba el contenido antes de valorar si la cita respalda la afirmación.",
  },
  discrepancia: {
    etiqueta: "Metadatos distintos",
    mensaje: "El identificador figura en el catálogo de prueba, pero algunos campos difieren.",
  },
  sinIdentificador: {
    etiqueta: "Sin identificador",
    mensaje: "La alerta no incluye un identificador. El cotejo queda pendiente.",
  },
  ausente: {
    etiqueta: "Sin registro en el catálogo",
    mensaje: "El catálogo de prueba no contiene este identificador. El cotejo queda pendiente.",
  },
};

const fechaLocal = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "short",
  timeStyle: "medium",
});

const interfaz = {
  area: document.getElementById("workspace"),
  casos: document.getElementById("casos"),
  probarEvidencia: document.getElementById("probar-evidencia"),
  casoCodigo: document.getElementById("caso-codigo"),
  casoTitulo: document.getElementById("caso-titulo"),
  casoContexto: document.getElementById("caso-contexto"),
  casoProgreso: document.getElementById("caso-progreso"),
  casoBarra: document.getElementById("caso-barra"),
  referencias: document.getElementById("referencias"),
  referenciaTitulo: document.getElementById("referencia-titulo"),
  referenciaPublicacion: document.getElementById("referencia-publicacion"),
  referenciaId: document.getElementById("referencia-id"),
  evidencia: document.getElementById("evidencia"),
  evidenciaTitulo: document.getElementById("evidencia-titulo"),
  afirmacion: document.getElementById("evidencia-afirmacion"),
  extracto: document.getElementById("evidencia-extracto"),
  catalogoEstado: document.getElementById("catalogo-estado"),
  catalogoMensaje: document.getElementById("catalogo-mensaje"),
  catalogoDiferencias: document.getElementById("catalogo-diferencias"),
  formulario: document.getElementById("revision-form"),
  revisor: document.getElementById("revisor"),
  decision: document.getElementById("decision"),
  decisionAyuda: document.getElementById("decision-ayuda"),
  motivo: document.getElementById("motivo"),
  borrador: document.getElementById("revision-borrador"),
  descartar: document.getElementById("descartar"),
  aviso: document.getElementById("revision-aviso"),
  historialVacio: document.getElementById("historial-vacio"),
  historialLista: document.getElementById("historial-lista"),
  pie: document.querySelector(".footer"),
};

const borradores = new Map();
const revisionesDeSesion = new Map();
const perfiles = etiquetasDeOpciones(interfaz.revisor);
const decisiones = etiquetasDeOpciones(interfaz.decision);
const prefijoHistorial = "medidiagnostica.v2.historial.";

let casoActivo = casos[0];
let referenciaActiva = casoActivo.referencias[0];

function etiquetasDeOpciones(campo) {
  const opciones = Array.from(campo.options).filter((opcion) => opcion.value);
  return new Map(opciones.map((opcion) => [opcion.value, opcion.textContent]));
}

function normalizar(valor) {
  return String(valor).normalize("NFC").trim().replace(/\s+/gu, " ").toLocaleLowerCase("es");
}

function cotejar(referencia) {
  if (!referencia.identificador.trim()) {
    return { estado: "sinIdentificador", diferencias: [] };
  }
  const ficha = catalogo.get(referencia.identificador.trim().toUpperCase());
  if (!ficha) {
    return { estado: "ausente", diferencias: [] };
  }
  const diferencias = Object.entries(camposBibliograficos)
    .filter(([campo]) => normalizar(referencia[campo]) !== normalizar(ficha[campo]))
    .map(([campo, etiqueta]) => ({
      etiqueta,
      alerta: referencia[campo],
      catalogo: ficha[campo],
    }));
  return { estado: diferencias.length ? "discrepancia" : "coincidencia", diferencias };
}

function claveHistorial(caso, referencia) {
  return `${prefijoHistorial}${caso.id}.${referencia.id}.`;
}

function leerRevision(clave) {
  try {
    const revision = JSON.parse(localStorage.getItem(clave));
    if (revision && typeof revision.id === "string" && perfiles.has(revision.revisor)
        && decisiones.has(revision.decision) && typeof revision.motivo === "string"
        && revision.motivo.trim() && typeof revision.fecha === "string"
        && Number.isFinite(Date.parse(revision.fecha)) && typeof revision.cotejo?.identificador === "string"
        && Object.hasOwn(resultadosCatalogo, revision.cotejo.estado)) {
      return revision;
    }
  } catch {
    // Un registro inválido se omite sin ocultar el resto del historial.
  }
  return null;
}

function cargarHistorial(prefijo) {
  let clavesPersistidas = [];
  try {
    clavesPersistidas = Object.keys(localStorage);
  } catch {
    // En modo de sesión solo se muestran las revisiones en memoria.
  }
  const persistidas = clavesPersistidas
    .filter((clave) => clave.startsWith(prefijo))
    .map(leerRevision)
    .filter(Boolean);
  const deSesion = [...revisionesDeSesion.entries()]
    .filter(([clave]) => clave.startsWith(prefijo))
    .map(([, revision]) => revision);
  return [...persistidas, ...deSesion].sort((a, b) => (
    Date.parse(b.fecha) - Date.parse(a.fecha) || b.id.localeCompare(a.id)
  ));
}

function guardarRevision(clave, revision) {
  try {
    localStorage.setItem(clave, JSON.stringify(revision));
    return true;
  } catch {
    revisionesDeSesion.set(clave, revision);
    return false;
  }
}

function nodo(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

function opcion(clase, activa) {
  const boton = nodo("button", clase, "");
  boton.type = "button";
  if (activa) boton.setAttribute("aria-current", "true");
  return boton;
}

function insignia(estado) {
  const etiqueta = nodo("span", "badge", resultadosCatalogo[estado].etiqueta);
  etiqueta.dataset.estado = estado;
  return etiqueta;
}

function contarRevisiones(caso) {
  return caso.referencias.filter((referencia) => (
    cargarHistorial(claveHistorial(caso, referencia)).length > 0
  )).length;
}

function seleccionarCaso(caso) {
  if (caso === casoActivo) return false;
  casoActivo = caso;
  referenciaActiva = caso.referencias[0];
  mostrarCaso();
  return true;
}

function mostrarCasos() {
  const botones = casos.map((caso) => {
    const boton = opcion("case-option", caso === casoActivo);
    boton.append(
      nodo("span", "option-code", caso.id),
      nodo("span", "option-title", caso.nombre),
      nodo("span", "option-subtitle", `${contarRevisiones(caso)} de ${caso.referencias.length} registradas`),
    );
    boton.addEventListener("click", () => {
      if (seleccionarCaso(caso)) interfaz.casoTitulo.focus();
    });
    return boton;
  });
  interfaz.casos.replaceChildren(...botones);
}

function mostrarReferencias() {
  const botones = casoActivo.referencias.map((referencia) => {
    const { estado } = cotejar(referencia);
    const [revision] = cargarHistorial(claveHistorial(casoActivo, referencia));
    const boton = opcion("reference-option", referencia === referenciaActiva);
    boton.append(
      nodo("span", "option-title", referencia.titulo),
      insignia(estado),
      nodo("span", "option-subtitle", revision ? `Guardada: ${decisiones.get(revision.decision)}` : "Revisión pendiente"),
    );
    boton.addEventListener("click", () => {
      if (referencia === referenciaActiva) return;
      referenciaActiva = referencia;
      mostrarReferencias();
      mostrarReferencia();
      interfaz.referenciaTitulo.focus();
    });
    return boton;
  });
  interfaz.referencias.replaceChildren(...botones);
}

function mostrarProgreso() {
  const total = casoActivo.referencias.length;
  const registradas = contarRevisiones(casoActivo);
  interfaz.casoProgreso.textContent = `${registradas} de ${total} revisiones registradas`;
  interfaz.casoBarra.max = total;
  interfaz.casoBarra.value = registradas;
}

function mostrarCaso() {
  interfaz.casoCodigo.textContent = `Caso ${casoActivo.id}`;
  interfaz.casoTitulo.textContent = casoActivo.nombre;
  interfaz.casoContexto.textContent = casoActivo.contexto;
  mostrarCasos();
  mostrarProgreso();
  mostrarReferencias();
  mostrarReferencia();
}

function mostrarHistorial(historial) {
  const entradas = historial.map((revision) => {
    const entrada = document.createElement("li");
    const metadatos = nodo("p", "", `${perfiles.get(revision.revisor)} · `);
    const fecha = nodo("time", "", fechaLocal.format(new Date(revision.fecha)));
    fecha.dateTime = revision.fecha;
    metadatos.append(fecha);

    const { estado, identificador } = revision.cotejo;
    const cotejo = nodo("p", "", `Cotejo al guardar: ${resultadosCatalogo[estado].etiqueta}`);
    if (identificador) cotejo.append(` · ${identificador}`);

    entrada.append(
      nodo("strong", "", decisiones.get(revision.decision)),
      metadatos,
      nodo("p", "history-motive", revision.motivo),
      cotejo,
    );
    return entrada;
  });
  interfaz.historialLista.replaceChildren(...entradas);
  interfaz.historialLista.hidden = entradas.length === 0;
  interfaz.historialVacio.hidden = entradas.length > 0;
}

function mostrarAvisoBorrador(hayCambios) {
  const aviso = hayCambios
    ? "Cambios sin guardar. Si recargas o cierras la página, perderás este borrador."
    : "";
  if (interfaz.borrador.textContent !== aviso) interfaz.borrador.textContent = aviso;
  interfaz.descartar.hidden = !hayCambios;
}

function cargarFormulario(contenido) {
  interfaz.revisor.value = contenido?.revisor ?? "";
  interfaz.decision.value = contenido?.decision ?? "";
  interfaz.motivo.value = contenido?.motivo ?? "";
  interfaz.motivo.setCustomValidity("");
  interfaz.aviso.textContent = "";
}

function datosDelFormulario() {
  return {
    revisor: interfaz.revisor.value,
    decision: interfaz.decision.value,
    motivo: interfaz.motivo.value,
  };
}

function coincideConGuardado(borrador, revision) {
  return borrador.revisor === (revision?.revisor ?? "")
    && borrador.decision === (revision?.decision ?? "")
    && borrador.motivo.trim() === (revision?.motivo ?? "");
}

function mostrarReferencia() {
  const { estado, diferencias } = cotejar(referenciaActiva);
  const { identificador, titulo, autoria, revista, anio } = referenciaActiva;
  interfaz.referenciaTitulo.textContent = titulo;
  interfaz.referenciaPublicacion.textContent = `${autoria}. ${revista}, ${anio}.`;
  interfaz.referenciaId.textContent = identificador
    ? `Identificador ficticio ${identificador}`
    : "Identificador sin informar";

  interfaz.afirmacion.textContent = casoActivo.afirmacion ?? "";
  interfaz.extracto.textContent = referenciaActiva.extracto ?? "";
  const hayExtracto = Boolean(casoActivo.afirmacion && referenciaActiva.extracto);
  interfaz.evidencia.hidden = !hayExtracto;
  interfaz.decisionAyuda.hidden = hayExtracto;
  if (hayExtracto) {
    interfaz.decision.removeAttribute("aria-describedby");
  } else {
    interfaz.decision.setAttribute("aria-describedby", interfaz.decisionAyuda.id);
  }
  document.getElementById("revision-instruccion").textContent = hayExtracto
    ? "Compara la afirmación con el extracto y justifica tu decisión."
    : "Este caso solo muestra la ficha bibliográfica. Puedes dejar anotado qué falta por comprobar.";

  interfaz.catalogoEstado.textContent = resultadosCatalogo[estado].etiqueta;
  interfaz.catalogoEstado.dataset.estado = estado;
  interfaz.catalogoMensaje.textContent = resultadosCatalogo[estado].mensaje;
  interfaz.catalogoDiferencias.replaceChildren(...diferencias.flatMap((diferencia) => [
    nodo("dt", "", diferencia.etiqueta),
    nodo("dd", "", `En la alerta: ${diferencia.alerta}`),
    nodo("dd", "", `En el catálogo: ${diferencia.catalogo}`),
  ]));
  interfaz.catalogoDiferencias.hidden = diferencias.length === 0;

  const clave = claveHistorial(casoActivo, referenciaActiva);
  const historial = cargarHistorial(clave);
  const borrador = borradores.get(clave);
  const hayCambios = borrador && !coincideConGuardado(borrador, historial[0]);
  if (!hayCambios) borradores.delete(clave);
  cargarFormulario(hayCambios ? borrador : historial[0]);
  mostrarAvisoBorrador(hayCambios);
  mostrarHistorial(historial);
}

interfaz.formulario.addEventListener("input", () => {
  const clave = claveHistorial(casoActivo, referenciaActiva);
  const [revision] = cargarHistorial(clave);
  const borrador = datosDelFormulario();
  const hayCambios = !coincideConGuardado(borrador, revision);
  if (hayCambios) {
    borradores.set(clave, borrador);
  } else {
    borradores.delete(clave);
  }
  mostrarAvisoBorrador(hayCambios);
  interfaz.motivo.setCustomValidity("");
  interfaz.aviso.textContent = "";
});

interfaz.descartar.addEventListener("click", () => {
  const clave = claveHistorial(casoActivo, referenciaActiva);
  borradores.delete(clave);
  mostrarReferencia();
  interfaz.revisor.focus();
  interfaz.aviso.textContent = "Cambios descartados.";
});

interfaz.formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  const contenido = datosDelFormulario();
  if (!contenido.motivo.trim()) {
    interfaz.motivo.setCustomValidity("Introduce el motivo de la revisión.");
    interfaz.motivo.reportValidity();
    return;
  }

  const clave = claveHistorial(casoActivo, referenciaActiva);
  const [anterior] = cargarHistorial(clave);
  if (coincideConGuardado(contenido, anterior)) {
    borradores.delete(clave);
    mostrarReferencia();
    interfaz.aviso.textContent = "Esta revisión ya está guardada.";
    return;
  }

  const revision = {
    id: crypto.randomUUID(),
    ...contenido,
    motivo: contenido.motivo.trim(),
    fecha: new Date().toISOString(),
    cotejo: {
      estado: cotejar(referenciaActiva).estado,
      identificador: referenciaActiva.identificador,
    },
  };
  const persistente = guardarRevision(`${clave}${revision.id}`, revision);
  borradores.delete(clave);
  mostrarReferencia();
  mostrarProgreso();
  mostrarCasos();
  mostrarReferencias();
  interfaz.aviso.textContent = persistente
    ? "Revisión guardada en este navegador."
    : "Revisión guardada en esta sesión. El navegador ha bloqueado el guardado permanente.";
  if (!persistente) {
    interfaz.pie.textContent = "Prototipo académico. Los cambios de esta sesión se pierden al cerrar la página.";
  }
});

interfaz.probarEvidencia.addEventListener("click", () => {
  seleccionarCaso(casos.find((caso) => caso.id === "MD-03"));
  interfaz.evidenciaTitulo.focus({ preventScroll: true });
  interfaz.evidenciaTitulo.scrollIntoView({ block: "start" });
});

mostrarCaso();
interfaz.area.hidden = false;
