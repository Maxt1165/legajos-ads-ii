import type { Json, Row } from '../../api/resources'
import { Badge, Button, Notice, Panel, TableContainer } from '../../components/ui'
import { date as formatDate } from '../../lib/format'
import { DataDetails } from './RemotePanel'

export type JsonObject = { [key: string]: Json }

function asObject(value: Json | undefined): JsonObject | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? value : null
}

function asArray(value: Json | undefined): JsonObject[] {
  return Array.isArray(value) ? value.map(asObject).filter((v): v is JsonObject => v !== null) : []
}

function formatPoints(value: Json | undefined): string {
  const num = Number(value)
  return Number.isFinite(num) ? num.toFixed(2) : '0.00'
}

function statusTone(estado: string): 'success' | 'warning' | 'neutral' {
  if (estado === 'CALIFICADO') return 'success'
  if (estado === 'PENDIENTE') return 'warning'
  return 'neutral'
}

export function RubrosTable({ rubros, total }: { rubros: JsonObject[]; total?: Json }) {
  if (!rubros.length) return null
  return (
    <TableContainer label="Desglose de puntaje por rubros">
      <table className="data-table data-table--left">
        <caption className="sr-only">Puntaje obtenido y máximo por cada rubro</caption>
        <thead>
          <tr>
            <th scope="col">N°</th>
            <th scope="col">Rubro</th>
            <th scope="col">Estado</th>
            <th scope="col">Puntaje</th>
            <th scope="col">Máximo</th>
          </tr>
        </thead>
        <tbody>
          {rubros.map((r, idx) => {
            const estado = String(r.estado ?? 'SIN MERITOS')
            return (
              <tr key={String(r.numero ?? idx)}>
                <td>{String(r.numero ?? idx + 1)}</td>
                <td>{String(r.denominacion ?? '—')}</td>
                <td><Badge tone={statusTone(estado)}>{estado}</Badge></td>
                <td><strong>{formatPoints(r.puntaje)}</strong></td>
                <td>{formatPoints(r.maximo)}</td>
              </tr>
            )
          })}
        </tbody>
        {total !== undefined && total !== null && (
          <tfoot>
            <tr>
              <th scope="row" colSpan={3}>Total</th>
              <td colSpan={2}><strong>{formatPoints(total)} pts</strong></td>
            </tr>
          </tfoot>
        )}
      </table>
    </TableContainer>
  )
}

export function PublishedReportsView({
  data,
  reclamos = [],
  onReport,
}: {
  data: Json
  reclamos?: Row[]
  onReport?: (report: JsonObject) => void
}) {
  const reports = asArray(data)
  if (!reports.length) return <Notice>Aún no hay informes publicados para tu legajo.</Notice>
  const reclamoPorInforme = new Map<number, Row>(
    reclamos.map(r => [Number(r.id_informe_evaluacion), r]),
  )

  return (
    <div className="ui-stack">
      {reports.map((report, idx) => {
        const contenido = asObject(report.contenido)
        const evaluacion = asObject(contenido?.evaluacion)
        const resultado = asObject(contenido?.resultado)
        const rubros = asArray(report.desglose).length ? asArray(report.desglose) : asArray(resultado?.rubros)
        const total = resultado?.puntajeTotal ?? evaluacion?.puntajetotal
        const cumple = resultado?.cumpleMinimo ?? evaluacion?.cumpleminimo
        const recomendacion = contenido?.recomendacion ?? evaluacion?.recomendacion
        const observaciones = contenido?.observaciones
        const numero = report.numero ?? report.id ?? idx + 1
        const version = report.version ?? 1
        const reportId = report.id != null ? Number(report.id) : null
        const reclamo = reportId != null ? reclamoPorInforme.get(reportId) : undefined

        return (
          <Panel key={String(report.id ?? idx)} className="ui-stack">
            <div className="panel-header-row">
              <div>
                <h3>Informe N° {String(numero)} · Versión {String(version)}</h3>
                <p className="ui-muted">
                  Emitido: {report.fechaemision ? formatDate(String(report.fechaemision)) : '—'}
                  {' · '}
                  Publicado: {report.fechapublicacion ? formatDate(String(report.fechapublicacion)) : '—'}
                </p>
              </div>
              <div className="ui-inline">
                <Badge tone="info">Total: {formatPoints(total)} pts</Badge>
                {cumple != null && (
                  <Badge tone={cumple ? 'success' : 'warning'}>
                    {cumple ? 'Cumple mínimo' : 'No alcanza mínimo'}
                  </Badge>
                )}
                {reclamo ? (
                  <Badge tone="warning">Reclamo enviado</Badge>
                ) : (
                  onReport && reportId != null && (
                    <Button variant="danger" onClick={() => onReport(report)}>
                      Reportar
                    </Button>
                  )
                )}
              </div>
            </div>

            {reclamo && (
              <Notice tone="warning">
                Reclamo registrado{reclamo.fecha_reclamo ? ` el ${formatDate(String(reclamo.fecha_reclamo))}` : ''}: {String(reclamo.argumento ?? '')}
              </Notice>
            )}

            {(recomendacion || observaciones) && (
              <div className="grid gap-3 md:grid-cols-2">
                {recomendacion && (
                  <div>
                    <span className="ui-muted">Recomendación</span>
                    <p>{String(recomendacion)}</p>
                  </div>
                )}
                {observaciones && (
                  <div>
                    <span className="ui-muted">Observaciones</span>
                    <p>{String(observaciones)}</p>
                  </div>
                )}
              </div>
            )}

            <RubrosTable rubros={rubros} total={total} />
          </Panel>
        )
      })}
    </div>
  )
}

export function CalculationResultView({ value }: { value: Json }) {
  const obj = asObject(value)
  if (!obj) return <DataDetails value={value} />

  if ('idInforme' in obj) {
    const resultado = asObject(obj.resultado)
    const rubros = asArray(resultado?.rubros)
    return (
      <div className="ui-stack">
        <div className="panel-header-row">
          <div>
            <h3>Informe #{String(obj.idInforme)} · Versión {String(obj.version ?? 1)}</h3>
            <p className="ui-muted">
              {obj.publicado ? 'Informe emitido y publicado para el docente.' : 'Informe emitido (pendiente de publicación en Informes).'}
            </p>
          </div>
          <div className="ui-inline">
            <Badge tone={obj.publicado ? 'success' : 'neutral'}>{obj.publicado ? 'Publicado' : 'Sin publicar'}</Badge>
            <Badge tone="info">Total: {formatPoints(resultado?.puntajeTotal)} pts</Badge>
            {resultado?.cumpleMinimo != null && (
              <Badge tone={resultado.cumpleMinimo ? 'success' : 'warning'}>
                {resultado.cumpleMinimo ? 'Cumple mínimo' : 'No alcanza mínimo'}
              </Badge>
            )}
          </div>
        </div>
        <RubrosTable rubros={rubros} total={resultado?.puntajeTotal} />
      </div>
    )
  }

  if ('rubros' in obj) {
    const rubros = asArray(obj.rubros)
    const pendientes = Number(obj.pendientes ?? 0)
    return (
      <div className="ui-stack">
        <div className="panel-header-row">
          <div className="ui-inline">
            <Badge tone="info">Total: {formatPoints(obj.puntajeTotal)} pts</Badge>
            <Badge tone={pendientes === 0 ? 'success' : 'warning'}>Pendientes: {pendientes}</Badge>
            {obj.cumpleMinimo != null && (
              <Badge tone={obj.cumpleMinimo ? 'success' : 'warning'}>
                {obj.cumpleMinimo ? 'Cumple mínimo' : 'No alcanza mínimo'}
              </Badge>
            )}
          </div>
        </div>
        <RubrosTable rubros={rubros} total={obj.puntajeTotal} />
      </div>
    )
  }

  if ('subrubros' in obj) {
    const subrubros = asArray(obj.subrubros)
    const estado = String(obj.estado ?? 'PENDIENTE')
    return (
      <div className="ui-stack">
        <div className="panel-header-row">
          <h3>{String(obj.numero ?? '')}. {String(obj.denominacion ?? 'Rubro')}</h3>
          <div className="ui-inline">
            <Badge tone={statusTone(estado)}>{estado}</Badge>
            <Badge tone="info">{formatPoints(obj.puntaje)} / {formatPoints(obj.maximo)} pts</Badge>
            <Badge tone={Number(obj.pendientes ?? 0) === 0 ? 'success' : 'warning'}>
              Pendientes: {String(obj.pendientes ?? 0)}
            </Badge>
          </div>
        </div>
        {subrubros.length > 0 && (
          <TableContainer label="Subrubros del rubro">
            <table className="data-table data-table--left">
              <thead>
                <tr>
                  <th scope="col">Orden</th>
                  <th scope="col">Subrubro</th>
                  <th scope="col">Puntaje</th>
                </tr>
              </thead>
              <tbody>
                {subrubros.map((s, idx) => (
                  <tr key={String(s.idSubRubro ?? idx)}>
                    <td>{String(s.orden ?? idx + 1)}</td>
                    <td>{String(s.descripcion ?? '—')}</td>
                    <td><strong>{formatPoints(s.puntaje)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableContainer>
        )}
      </div>
    )
  }

  return <DataDetails value={value} />
}
