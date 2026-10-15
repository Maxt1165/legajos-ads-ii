import type { Evidence } from './model.ts'

export const teachers = [
  {
    id: 'D-001',
    name: 'Ana Torres Vásquez',
    initials: 'AT',
    department: 'Ingeniería Informática',
    faculty: 'Ingeniería Industrial',
    category: 'Asociado',
    since: '2021-08-16',
    process: 'Ratificación y propuesta de promoción',
    complete: true,
    evaluatedAt: '2026-10-14T17:00:00-05:00',
    promotionEligible: true,
    scores: [25, 8, 7, 5.4, 8.5, 3.2, 2, 3, 6, 6, 3],
  },
  {
    id: 'D-002',
    name: 'Luis Mendoza Ruiz',
    initials: 'LM',
    department: 'Matemática',
    faculty: 'Ciencias',
    category: 'Auxiliar',
    since: '2023-04-10',
    process: 'Ratificación',
    complete: true,
    evaluatedAt: '2026-10-14T17:00:00-05:00',
    promotionEligible: false,
    scores: [20, 4, 3.5, 4, 6, 1.5, 1, 2, 3, 4, 1],
  },
  {
    id: 'D-003',
    name: 'Elena García Flores',
    initials: 'EG',
    department: 'Ingeniería Informática',
    faculty: 'Ingeniería Industrial',
    category: 'Auxiliar',
    since: '2023-09-01',
    process: 'Ratificación',
    complete: false,
    evaluatedAt: null,
    promotionEligible: false,
    scores: [20, 6, 3.5, 4.8, 7, 1, 2, 3, 4, 6, 2],
  },
  {
    id: 'D-004', name: 'Diego Castillo Pérez', initials: 'DC',
    department: 'Ingeniería Informática', faculty: 'Ingeniería Industrial',
    category: 'Auxiliar', since: '2023-08-01', process: 'Ratificación',
    complete: false, evaluatedAt: null, promotionEligible: false,
    scores: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  },
]
export type Teacher = (typeof teachers)[number]
export const studentTeacherId = 'D-001'

// Desglose ficticio de la evaluación consultada en el portal docente.
// Son calificaciones registradas; no constituyen un motor de cálculo de CU07.
export const studentEvaluationItems = [
  [{ label: 'Grado académico de Doctor (excluyente)', points: 25 }],
  [
    { label: 'Dos ponencias internacionales', points: 3 },
    { label: 'Dos capacitaciones de más de un año', points: 3 },
    { label: 'Cuatro capacitaciones de 40 horas', points: 2 },
  ],
  [{ label: 'Dos trabajos de investigación', points: 7 }],
  [
    { label: 'Asistencia a clases', points: 1.2 },
    { label: 'Asistencia a reuniones', points: 1.2 },
    { label: 'Cumplimiento en reuniones', points: 1 },
    { label: 'Tareas y entrega de actas', points: 1 },
    { label: 'Desempeño docente', points: 1 },
  ],
  [
    { label: 'Personalidad y dominio del auditorio', points: 0.8 },
    { label: 'Dominio de la asignatura', points: 2.6 },
    { label: 'Respuesta al jurado', points: 2.5 },
    { label: 'Recursos didácticos', points: 0.8 },
    { label: 'Entrevista personal', points: 1.8 },
  ],
  [
    { label: 'Jefatura de Departamento: cuatro años', points: 1.2 },
    { label: 'Organización de cuatro eventos', points: 2 },
  ],
  [{ label: 'Dos módulos de enseñanza', points: 2 }],
  [{ label: 'Inglés avanzado', points: 3 }],
  [
    { label: 'Consejería acreditada al 100 %', points: 4 },
    { label: 'Patrocinio de dos tesis sustentadas', points: 2 },
  ],
  [{ label: 'Encuesta de alumnos: 82 puntos', points: 6 }],
  [{ label: 'Tres actividades de responsabilidad social', points: 3 }],
] satisfies { label: string; points: number }[][]

export const evidence: Evidence[] = teachers.flatMap((teacher) => [
  {
    id: `${teacher.id}-01`,
    teacherId: teacher.id,
    title:
      teacher.id === 'D-001'
        ? 'Grado académico de Doctor'
        : 'Grado académico de Maestro',
    rubricIndex: 0,
    issuer: 'Universidad Nacional de Piura',
    issued: '2022-07-20',
    description: 'Constancia de grado académico',
    detail:
      'Se deja constancia del grado académico del docente indicado y de su incorporación al registro de grados y títulos.',
  },
  {
    id: `${teacher.id}-02`,
    teacherId: teacher.id,
    title: 'Ponencia en congreso internacional',
    rubricIndex: 1,
    issuer: 'Comité Académico',
    issued: '2025-06-12',
    description: 'Certificado de participación como ponente',
    detail:
      'Participación en calidad de ponente en el Congreso Internacional de Innovación Educativa. Evento realizado el 12 de junio de 2025.',
  },
  {
    id: `${teacher.id}-03`,
    teacherId: teacher.id,
    title: 'Trabajo de investigación',
    rubricIndex: 2,
    issuer: 'Unidad de Investigación',
    issued: '2025-11-18',
    description: 'Registro de producción investigadora',
    detail:
      'Trabajo: Herramientas digitales para el seguimiento académico. Referencia de reconocimiento pendiente de corroboración por el evaluador.',
  },
])
