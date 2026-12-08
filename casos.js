"use strict";

const casos = [
  {
    id: "MD-01",
    nombre: "Seguimiento pulmonar",
    contexto: "Revisa las citas que acompañan una alerta sobre un hallazgo pulmonar ficticio.",
    referencias: [
      {
        id: "R1",
        identificador: "SIM-ONC-101",
        titulo: "Registro simulado de hallazgos pulmonares",
        autoria: "Equipo Atlas",
        revista: "Cuadernos de simulación oncológica",
        anio: 2025,
      },
      {
        id: "R2",
        identificador: "SIM-ONC-102",
        titulo: "Revisión ficticia del seguimiento por imagen",
        autoria: "Equipo Horizonte",
        revista: "Archivo de ensayos simulados",
        anio: 2024,
      },
      {
        id: "R3",
        identificador: "",
        titulo: "Notas simuladas sobre revisión multidisciplinar",
        autoria: "Equipo Pórtico",
        revista: "Archivo de ensayos simulados",
        anio: 2025,
      },
    ],
  },
  {
    id: "MD-02",
    nombre: "Evaluación mamaria",
    contexto: "Coteja la documentación citada en una alerta de evaluación mamaria simulada.",
    referencias: [
      {
        id: "R1",
        identificador: "SIM-ONC-201",
        titulo: "Cohorte ficticia de evaluación mamaria",
        autoria: "Equipo Ágora",
        revista: "Cuadernos de simulación oncológica",
        anio: 2025,
      },
      {
        id: "R2",
        identificador: "SIM-ONC-299",
        titulo: "Ejercicio de revisión de antecedentes de imagen",
        autoria: "Equipo Litoral",
        revista: "Archivo de ensayos simulados",
        anio: 2026,
      },
    ],
  },
  {
    id: "MD-03",
    nombre: "Pertinencia de la evidencia",
    contexto: "Una alerta oncológica ficticia atribuye una mejora operativa a un protocolo de revisión por imagen.",
    afirmacion: "El protocolo redujo el tiempo de revisión radiológica.",
    referencias: [
      {
        id: "R1",
        identificador: "SIM-ONC-301",
        titulo: "Ejercicio simulado de concordancia en revisión por imagen",
        autoria: "Equipo Andén",
        revista: "Cuadernos de simulación oncológica",
        anio: 2025,
        extracto: "El ejercicio evaluó el grado de acuerdo entre dos revisores al clasificar imágenes simuladas. El tiempo de revisión no se midió.",
      },
    ],
  },
];

const catalogo = new Map([
  ["SIM-ONC-101", {
    titulo: "Registro simulado de hallazgos pulmonares",
    autoria: "Equipo Atlas",
    revista: "Cuadernos de simulación oncológica",
    anio: 2025,
  }],
  ["SIM-ONC-102", {
    titulo: "Revisión ficticia de la documentación por imagen",
    autoria: "Equipo Horizonte",
    revista: "Archivo de ensayos simulados",
    anio: 2023,
  }],
  ["SIM-ONC-201", {
    titulo: "Cohorte ficticia de evaluación mamaria",
    autoria: "Equipo Ágora",
    revista: "Cuadernos de simulación oncológica",
    anio: 2025,
  }],
  ["SIM-ONC-301", {
    titulo: "Ejercicio simulado de concordancia en revisión por imagen",
    autoria: "Equipo Andén",
    revista: "Cuadernos de simulación oncológica",
    anio: 2025,
  }],
]);
