import { evidence, teachers } from './mockData.ts'
import type { Teacher } from './mockData.ts'
import { isDocumentStore } from '../records/documents.ts'
import type { DocumentStore } from '../records/documents.ts'
export {
  evidence,
  teachers,
  studentTeacherId,
  studentEvaluationItems,
} from './mockData.ts'
export type { Teacher } from './mockData.ts'

export type Verdict = 'aprobado' | 'observado' | 'rechazado'
export type RecommendationKind =
  'ratificar' | 'no-ratificar' | 'proponer-promocion'
export type ReportKind = 'final' | 'resumen'
export type View =
  'documentos' | 'recomendaciones' | 'informes' | 'resultados' | 'componentes'

export const rubric = [
  ['Grados y títulos', 25],
  ['Actualizaciones y capacitaciones', 10],
  ['Trabajos de investigación', 10],
  ['Informes del Departamento Académico', 6],
  ['Clase magistral y entrevista', 10],
  ['Cargos directivos o apoyo administrativo', 7],
  ['Materiales de enseñanza', 3],
  ['Idiomas', 6],
  ['Asesoría a alumnos', 9],
  ['Evaluación de los alumnos', 8],
  ['Responsabilidad social universitaria', 6],
] as const

export type Evidence = {
  id: string
  teacherId: string
  title: string
  rubricIndex: number
  issuer: string
  issued: string
  description: string
  detail: string
  content?: string
  fileName?: string
  version?: number
  source?: 'upload'
  file?: { id: string; name: string; content: string; version: number; date: string }
  previousFiles?: NonNullable<Evidence['file']>[]
  correction?: string
  evaluationId?: string
}
export const verdictLabels: Record<Verdict, string> = {
  aprobado: 'Aprobado',
  observado: 'Observado',
  rechazado: 'Rechazado',
}
export const recommendationLabels: Record<RecommendationKind, string> = {
  ratificar: 'Ratificar',
  'no-ratificar': 'No ratificar',
  'proponer-promocion': 'Ratificar y proponer promoción',
}
export type Validation = {
  id: string
  evidenceId: string
  verdict: Verdict
  justification: string
  createdAt: string
  evidenceVersion?: number
  deadline?: string
  versionId?: string
  evaluationId?: string
}
export type Recommendation = {
  id: string
  teacherId: string
  kind: RecommendationKind
  reason: string
  createdAt: string
}
export type Report = {
  id: string
  evaluationId?: string
  teacherId: string
  teacherName: string
  category: string
  department: string
  process: string
  kind: ReportKind
  title: string
  createdAt: string
  complete: boolean
  scores: number[]
  recommendation: Recommendation | null
  includeDetails: boolean
  includeValidation: boolean
  warnings?: string[]
  validations: { title: string; status: string; justification: string; documentId?: string; versionId?: string; evaluationId?: string }[]
}
export type Workspace = {
  version: 1
  validations: Validation[]
  recommendations: Recommendation[]
  reports: Report[]
  documents?: Evidence[]
  documentStore?: DocumentStore
  evaluations?: Record<string, { id?: string; postulationId?: string; totalScore?: number; commissionId?: string; complete: boolean; evaluatedAt: string | null; acta?: string }>
  publications?: Record<string, string>
}
export const getEvidence = (workspace: Workspace) => workspace.documents ?? evidence
export const storageKey = 'legajos-evaluacion-demo-v1'
export const initialWorkspace: Workspace = {
  version: 1,
  validations: evidence
    .filter(
      (item) =>
        teachers.find((teacher) => teacher.id === item.teacherId)?.complete,
    )
    .map((item) => ({
      id: item.id === 'D-001-01' ? 'VAL-MUESTRA-01' : `VAL-MUESTRA-${item.id}`,
      evidenceId: item.id,
      verdict: 'aprobado' as const,
      justification:
        'Documentación revisada antes del cierre de la evaluación.',
      createdAt: '2026-10-14T15:30:00-05:00',
    })),
  recommendations: [],
  reports: [],
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null
const isText = (value: unknown): value is string => typeof value === 'string'
const isDate = (value: unknown) =>
  isText(value) && Number.isFinite(Date.parse(value))
const isRecommendation = (v: unknown): v is Recommendation =>
  isRecord(v) &&
  isText(v.id) &&
  teachers.some((t) => t.id === v.teacherId) &&
  isText(v.kind) &&
  Object.hasOwn(recommendationLabels, v.kind) &&
  isText(v.reason) &&
  isDate(v.createdAt)
export function isWorkspace(v: unknown): v is Workspace {
  return (
    isRecord(v) &&
    v.version === 1 &&
    (v.documentStore === undefined || isDocumentStore(v.documentStore)) &&
    Array.isArray(v.validations) &&
    v.validations.every(
      (item) =>
        isRecord(item) &&
        isText(item.id) &&
        isText(item.evidenceId) &&
        (item.versionId === undefined || isText(item.versionId)) &&
        (item.evaluationId === undefined || isText(item.evaluationId)) &&
        isText(item.verdict) &&
        Object.hasOwn(verdictLabels, item.verdict) &&
        isText(item.justification) &&
        isDate(item.createdAt),
    ) &&
    Array.isArray(v.recommendations) &&
    v.recommendations.every(isRecommendation) &&
    Array.isArray(v.reports) &&
    v.reports.every(
      (item) =>
        isRecord(item) &&
        [
          'id',
          'teacherId',
          'teacherName',
          'category',
          'department',
          'process',
          'title',
        ].every((key) => isText(item[key])) &&
        isDate(item.createdAt) &&
        (item.kind === 'final' || item.kind === 'resumen') &&
        typeof item.complete === 'boolean' &&
        typeof item.includeDetails === 'boolean' &&
        typeof item.includeValidation === 'boolean' &&
        (item.warnings === undefined ||
          (Array.isArray(item.warnings) && item.warnings.every(isText))) &&
        Array.isArray(item.scores) &&
        item.scores.length === rubric.length &&
        item.scores.every(
          (score, i) =>
            typeof score === 'number' &&
            Number.isFinite(score) &&
            score >= 0 &&
            score <= rubric[i][1],
        ) &&
        (item.recommendation === null ||
          isRecommendation(item.recommendation)) &&
        Array.isArray(item.validations) &&
        item.validations.every(
          (row) =>
            isRecord(row) &&
            isText(row.title) &&
            isText(row.status) &&
            isText(row.justification),
        ),
    )
  )
}
export function loadWorkspace(): { workspace: Workspace; notice: string } {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return { workspace: initialWorkspace, notice: '' }
    const parsed: unknown = JSON.parse(raw)
    if (!isWorkspace(parsed)) throw new Error('Invalid local data')
    // Completar antecedentes de muestra sin borrar validaciones ni informes previos.
    const ids = new Set(parsed.validations.map((item) => item.id))
    return {
      workspace: {
        ...parsed,
        validations: [
          ...initialWorkspace.validations.filter((item) => !ids.has(item.id)),
          ...parsed.validations.map((item) =>
            item.id.startsWith('VAL-MUESTRA-') &&
            item.justification ===
              'Evidencia de muestra revisada antes del cierre de la evaluación.'
              ? {
                  ...item,
                  justification: 'Documentación revisada antes del cierre de la evaluación.',
                }
              : item,
          ),
        ],
      },
      notice: '',
    }
  } catch {
    return {
      workspace: initialWorkspace,
      notice:
        'No se pudo recuperar la información guardada.',
    }
  }
}
export function totalScore(scores: number[]) {
  // Sumar los decimales expresados sin redondear cada ítem ni el umbral de 55.
  const parts = scores.map((value) => {
    if (!Number.isFinite(value)) throw new RangeError('Puntaje no finito')
    const [coefficient, exponent = '0'] = value.toString().split('e')
    const [whole, fraction = ''] = coefficient.split('.')
    return {
      units: BigInt(whole + fraction),
      places: fraction.length - Number(exponent),
    }
  })
  const places = Math.max(0, ...parts.map((part) => part.places))
  const units = parts.reduce(
    (sum, part) => sum + part.units * 10n ** BigInt(places - part.places),
    0n,
  )
  return Number(`${units}e-${places}`)
}
export const number = (value: number) =>
  new Intl.NumberFormat('es-PE', { maximumFractionDigits: 20 }).format(value)
export const date = (value: string) =>
  new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Lima',
  }).format(new Date(value))
export const shortDate = (value: string) =>
  new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeZone: 'America/Lima',
  }).format(new Date(`${value}T12:00:00-05:00`))
export const latestValidation = (workspace: Workspace, id: string) => {
  const document = getEvidence(workspace).find(e => e.id === id)
  const version = document?.version ?? 1
  return workspace.validations.findLast((item) => item.evidenceId === id &&
    (!item.evaluationId || !document?.evaluationId || item.evaluationId === document.evaluationId) &&
    (item.versionId ? item.versionId === document?.file?.id : (item.evidenceVersion ?? 1) === version))
}
export function getEvidenceVersion(workspace: Workspace, documentId: string, versionId: string): Evidence | undefined {
  const document = getEvidence(workspace).find(item => item.id === documentId)
  if (!document) return undefined
  const file = [document.file, ...(document.previousFiles ?? [])].find(item => item?.id === versionId)
  return file ? { ...document, file, version: file.version, content: file.content, fileName: file.name } : undefined
}
/** Compatibilidad con el repositorio documental de la rama entrante. */
export const allEvidence = (workspace: Workspace): Evidence[] => {
  const documents = workspace.documents ?? []
  const ids = new Set(documents.map(document => document.id))
  return [...evidence.filter(document => !ids.has(document.id)), ...documents]
}
export const latestRecommendation = (workspace: Workspace, id: string) =>
  workspace.recommendations.findLast((item) => item.teacherId === id)
export const canReviewEvidence = (teacher: Teacher, document?: Evidence) =>
  !teacher.complete || document?.source === 'upload'

/** Guardas del prototipo; no sustituyen una revisión de elegibilidad institucional. */
export function evaluationIssues(
  teacher: Teacher,
  workspace: Workspace,
): string[] {
  if (!teacher.complete)
    return [
      'La evaluación está en curso. Debe finalizarse antes de emitir una recomendación.',
    ]
  const unresolved = getEvidence(workspace).filter((item) => {
    if (item.teacherId !== teacher.id) return false
    const validation = latestValidation(workspace, item.id)
    return (
      !validation ||
      validation.verdict === 'observado' ||
      !teacher.evaluatedAt ||
      Date.parse(validation.createdAt) > Date.parse(teacher.evaluatedAt)
    )
  })
  return unresolved.length
    ? [
        'Las validaciones del expediente no coinciden con una evaluación concluida. Revisa sus antecedentes antes de recomendar o generar un informe final.',
      ]
    : []
}

export function recommendationAllowed(
  teacher: Teacher,
  kind: RecommendationKind,
) {
  return (
    teacher.complete &&
    (kind === 'no-ratificar' || totalScore(teacher.scores) >= 55) &&
    (kind !== 'proponer-promocion' || teacher.promotionEligible)
  )
}

export function finalReportIssues(
  teacher: Teacher,
  workspace: Workspace,
): string[] {
  const issues = evaluationIssues(teacher, workspace)
  const recommendation = latestRecommendation(workspace, teacher.id)
  if (!recommendation)
    return [
      ...issues,
      'Registra la recomendación del comité antes de generar el informe final.',
    ]
  if (!recommendationAllowed(teacher, recommendation.kind))
    issues.push(
      'La recomendación registrada no corresponde al estado o a los requisitos de esta evaluación.',
    )
  if (
    teacher.evaluatedAt &&
    Date.parse(recommendation.createdAt) < Date.parse(teacher.evaluatedAt)
  )
    issues.push(
      'La evaluación se actualizó después de la recomendación. Registra una recomendación revisada.',
    )
  const changedAfterRecommendation = getEvidence(workspace).some((item) => {
    if (item.teacherId !== teacher.id) return false
    const validation = latestValidation(workspace, item.id)
    return (
      validation &&
      Date.parse(validation.createdAt) > Date.parse(recommendation.createdAt)
    )
  })
  if (changedAfterRecommendation)
    issues.push(
      'La documentación cambió después de la recomendación. Se requiere una recomendación revisada.',
    )
  return issues
}
export const createId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ]!,
  )
export function reportHtml(report: Report) {
  const e = escapeHtml
  const rows = rubric
    .map(
      ([label, max], i) =>
        `<tr><td>${i + 1}. ${e(label)}</td><td>${number(report.scores[i])}</td><td>${max}</td></tr>`,
    )
    .join('')
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(report.title)}</title><style>body{font:16px/1.6 system-ui;max-width:900px;margin:40px auto;padding:20px;color:#203342}table{width:100%;border-collapse:collapse}td,th{text-align:left;border-bottom:1px solid #c0ced7;padding:10px}p{white-space:pre-wrap}@media print{body{margin:0}}</style></head><body><p>LEGAJOS / UNP</p><h1>${e(report.title)}</h1><p>${report.kind === 'final' ? 'Informe de evaluación' : 'Resumen de puntajes · borrador'}</p><p>Referencia: ${e(report.id)}<br>Generado: ${e(date(report.createdAt))}</p>${report.warnings?.length ? '<p><strong>Observaciones del borrador:</strong> ' + report.warnings.map(e).join(' ') + '</p>' : ''}<h2>${e(report.teacherName)}</h2><p>${e(report.category)} · ${e(report.department)}<br>${e(report.process)}</p><p>Puntaje ${report.complete ? 'final' : 'provisional'}: <strong>${number(totalScore(report.scores))} / 100</strong>. Mínimo reglamentario: 55, sin redondeo.</p>${report.includeDetails ? `<table><thead><tr><th>Rubro</th><th>Puntaje</th><th>Máximo</th></tr></thead><tbody>${rows}</tbody></table>` : ''}<h2>Recomendación</h2><p>${report.recommendation ? e(recommendationLabels[report.recommendation.kind]) + '\n' + e(report.recommendation.reason) : 'Pendiente de emisión. Este resumen no sustituye al informe final.'}</p>${report.includeValidation ? '<h2>Revisión documental</h2>' + report.validations.map((v) => `<h3>${e(v.title)}</h3><p>${e(v.status)}. ${e(v.justification)}</p>`).join('') : ''}<p>La comisión recomienda. La aprobación y resolución corresponden a los órganos competentes.</p></body></html>`
}
export function downloadReport(report: Report) {
  const url = URL.createObjectURL(
    new Blob([reportHtml(report)], { type: 'text/html;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `informe-${report.teacherId}-${report.createdAt.slice(0, 10)}-${report.id.slice(-8)}.html`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
