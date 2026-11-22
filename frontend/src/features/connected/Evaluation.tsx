import { useCallback, useEffect, useRef, useState } from 'react'
import type { Api } from '../../api/client'
import type { DecisionMerito, DecisionPrueba, Json, Row, Rubro } from '../../api/resources'
import { Badge, Button, Checkbox, FormFeedback, Input, Notice, Panel, Select, Textarea } from '../../components/ui'
import { useApiRemote } from '../../hooks/useApiRemote'
import { Action, Modal, RemoteStatus } from './RemotePanel'
import { CalculationResultView } from './ResultReportView'
import { rowLabel } from './schema'
import { belongsToRubro } from './evaluationModel'

export function Evaluation({ api }: { api: Api }) {
  const load = useCallback(async () => {
    const [evaluaciones, asignaciones, postulaciones, convocatorias, legajos, docentes] = await Promise.all([
      api.all('evaluaciones'),
      api.all('asignaciones-comision').catch(() => []),
      api.all('postulaciones').catch(() => []),
      api.all('convocatorias').catch(() => []),
      api.all('legajos').catch(() => []),
      api.all('docentes').catch(() => []),
    ])
    return { evaluaciones, asignaciones, postulaciones, convocatorias, legajos, docentes }
  }, [api])
  const remote = useApiRemote(api, load)
  const [selected, select] = useState('')
  const labelFor = (e: Row) => {
    const assign = remote.data?.asignaciones.find(a => a.id === e.id_comision_asignada)
    const post = assign ? remote.data?.postulaciones.find(p => p.id === assign.id_postulacion) : undefined
    const conv = post ? remote.data?.convocatorias.find(c => c.id === post.id_convocatoria) : undefined
    const legajo = post ? remote.data?.legajos.find(l => l.id === post.id_legajo) : undefined
    const teacher = legajo ? remote.data?.docentes.find(d => d.id === legajo.id_docente) : undefined
    const teacherName = teacher ? `${String(teacher.nombres)} ${String(teacher.apellidos)}` : `Evaluación #${e.id}`
    const convText = conv?.num_resolucion ? ` · ${String(conv.num_resolucion)}` : ''
    const statusText = e.fecha_conclusion ? 'Concluida' : 'Pendiente'
    return `${teacherName}${convText} · ${statusText}`
  }
  return <div className="ui-stack"><Panel className="ui-stack"><h2>Calificar expediente</h2><RemoteStatus {...remote} />
    {remote.data && <Select label="Evaluación" value={selected} onChange={e => select(e.target.value)}><option value="">Selecciona una evaluación</option>{remote.data.evaluaciones.map(e => <option key={e.id} value={e.id}>{labelFor(e)}</option>)}</Select>}
    {!remote.data?.evaluaciones.length && !remote.loading && !remote.error && <Notice>Inicia una evaluación sobre un expediente asignado para poder calificarlo.</Notice>}
  </Panel>{selected && <EvaluationDetail key={selected} api={api} id={Number(selected)} />}</div>
}
function EvaluationDetail({ api, id }: { api: Api; id: number }) {
  const load = useCallback(async () => {
    const evaluation = await api.get('evaluaciones', id)
    const assignment = await api.get('asignaciones-comision', Number(evaluation.id_comision_asignada))
    const postulation = await api.get('postulaciones', Number(assignment.id_postulacion))
    const convocatoria = await api.get('convocatorias', Number(postulation.id_convocatoria))
    const [catalog, presentations, merits, proofs, scores] = await Promise.all([api.catalogo(Number(convocatoria.id_tabla_calificacion)), api.all('presentaciones', { id_postulacion: postulation.id }), api.all('meritos', { id_legajo: Number(postulation.id_legajo) }), api.all('pruebas', { id_evaluacion_legajo: id }), api.all('evaluaciones-merito', { id_evaluacion_legajo: id })])
    return { evaluation, catalog, presentations, merits, proofs, scores }
  }, [api, id])
  const remote = useApiRemote(api, load)
  const [result, setResult] = useState<Json | undefined>()
  const [closing, setClosing] = useState(false)
  const [rubroNumber, setRubroNumber] = useState('')
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 4000)
    return () => window.clearTimeout(timer)
  }, [feedback])
  return <div className="ui-stack"><RemoteStatus {...remote} />
    <FormFeedback message={feedback} />
    {result !== undefined && <Panel className="ui-stack"><h2>Resultado del cálculo</h2><CalculationResultView value={result} /></Panel>}
    {remote.data && <><Panel className="ui-stack">
      <div className="panel-header-row">
        <div>
          <h2>Tabla: {String(remote.data.catalog.tabla.resolucion)}</h2>
          <p className="ui-muted">Puntaje mínimo requerido: {String(remote.data.catalog.tabla.puntaje_minimo ?? 55)} pts</p>
        </div>
        <div className="ui-inline">
          <Badge tone="info">Puntaje total: {String(remote.data.evaluation.puntaje_total ?? 'Pendiente')}</Badge>
          <Badge tone={remote.data.evaluation.fecha_conclusion ? 'success' : 'neutral'}>{remote.data.evaluation.fecha_conclusion ? 'Evaluación concluida' : 'Evaluación abierta'}</Badge>
        </div>
      </div>
    </Panel>
      {!remote.data.evaluation.fecha_conclusion && <>
        <Select label="Rubro a calificar" value={rubroNumber} onChange={e => setRubroNumber(e.target.value)}><option value="">Selecciona un rubro</option>{remote.data.catalog.rubros.map(r => <option key={r.id} value={r.numero}>{r.numero}. {r.denominacion}</option>)}</Select>
        {remote.data.catalog.rubros.filter(r => String(r.numero) === rubroNumber).map(rubro => <RubricForm key={rubro.id} api={api} id={id} rubro={rubro} presentations={remote.data!.presentations.filter(p => belongsToRubro(p, rubro))} merits={remote.data!.merits} proofs={remote.data!.proofs} scores={remote.data!.scores} saved={value => { setResult(value); setFeedback('Calificación del rubro actualizada.'); api.invalidate(); remote.reload() }} />)}
        <Action label="Recalcular total" run={async () => { setResult(await api.recalcular(id)); setFeedback('Puntaje total recalculado.'); api.invalidate(); remote.reload() }} />
        {typeof result === 'object' && result !== null && !Array.isArray(result) && Number(result.pendientes ?? 0) > 0 && (
          <Notice tone="warning">Quedan {String(result.pendientes)} elemento(s) pendiente(s) por validar o calificar (incluidos todos los ítems de pruebas registradas) antes de poder concluir.</Notice>
        )}
        <Button onClick={() => setClosing(true)}>Concluir evaluación y emitir informe</Button>
      </>}
      {closing && <CloseForm api={api} id={id} close={() => setClosing(false)} saved={value => { setClosing(false); setResult(value); setFeedback('Evaluación concluida e informe emitido.'); api.invalidate(); remote.reload() }} />}
    </>}
  </div>
}
function RubricForm({ api, id, rubro, presentations, merits, proofs, scores, saved }: { api: Api; id: number; rubro: Rubro; presentations: Row[]; merits: Row[]; proofs: Row[]; scores: Row[]; saved: (v: Json) => void }) {
  const [decisions, setDecisions] = useState<Record<number, { quantity: string; accept: boolean; score: string; reason: string }>>({})
  const [testDecisions, setTestDecisions] = useState<Record<string, { proof: string; score: string; reason: string }>>({})
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useState('')
  const concepts = rubro.subrubros.flatMap<{ key: string; idItem?: number; idSubRubro?: number; label: string; maxScore?: unknown }>(s => s.items.length ? s.items.map(i => ({ key: `i${i.id}`, idItem: i.id, idSubRubro: undefined, label: i.descripcion, maxScore: i.puntaje_por_unidad })) : [{ key: `s${s.id}`, idItem: undefined, idSubRubro: s.id, label: s.descripcion, maxScore: s.puntaje_maximo }])
  const defaultProofFor = (c: { idItem?: number }) => {
    const target = c.idItem ? 'CLASE MAGISTRAL' : 'ENTREVISTA PERSONAL'
    const match = proofs.find(p => p.denominacion === target)
    return match ? String(match.id) : ''
  }
  async function submit(proposal: boolean) {
    if (lock.current) return
    lock.current = true; setBusy(true); setError('')
    try {
      if (proposal) { saved(await api.calificar(id, rubro.numero)); return }
      const meritos: DecisionMerito[] = presentations.filter(p => !!decisions[p.id]).map(p => {
        const d = decisions[p.id]
        if (d.quantity === '' || !Number.isFinite(Number(d.quantity)) || Number(d.quantity) < 0) throw new Error('Indica una cantidad acreditada válida.')
        if (d.score !== '' && (!Number.isFinite(Number(d.score)) || Number(d.score) < 0 || !d.reason.trim())) throw new Error('El puntaje expreso requiere un valor válido y una justificación.')
        return { idPresentacion: p.id, cantidadAcreditada: Number(d.quantity), aceptar: d.accept, ...(d.score !== '' ? { puntajeAsignado: Number(d.score), justificacion: d.reason.trim() } : {}) }
      })
      const pruebas: DecisionPrueba[] = concepts.filter(c => testDecisions[c.key]?.score !== '').filter(c => testDecisions[c.key]?.score != null).map(c => {
        const d = testDecisions[c.key]
        const proofId = d.proof || defaultProofFor(c)
        if (!proofId || !Number.isFinite(Number(d.score)) || Number(d.score) < 0) throw new Error('Selecciona la prueba y un puntaje válido.')
        return { idPrueba: Number(proofId), ...(c.idItem ? { idItem: c.idItem } : { idSubRubro: c.idSubRubro }), puntaje: Number(d.score), justificacion: d.reason.trim() }
      })
      saved(await api.calificar(id, rubro.numero, proposal ? undefined : { meritos, pruebas }))
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudo calificar.') }
    finally { lock.current = false; setBusy(false) }
  }
  return <Panel className="ui-stack"><h2>{rubro.numero}. {rubro.denominacion}</h2><p>Máximo: {String(rubro.puntaje_maximo)}</p>
    <form className="ui-stack" onSubmit={e => { e.preventDefault(); void submit(false) }}><fieldset disabled={busy} className="user-form-fields ui-stack">
      {presentations.map(p => {
        const previous = scores.find(s => s.id_presentacion_m === p.id)
        const d = decisions[p.id] ?? { quantity: String(previous?.cantidad_acreditada ?? p.cantidad_declarada), accept: false, score: '', reason: '' }
        const change = (patch: Partial<typeof d>) => setDecisions({ ...decisions, [p.id]: { ...d, ...patch } })
        return <section key={p.id} className="remote-record ui-stack"><h3>{merits.find(m => m.id === p.id_registro_merito)?.descripcion as string ?? `Mérito #${p.id_registro_merito}`}</h3>
          <p className="ui-muted">Propuesto: {String(previous?.puntaje_calculado ?? 'Pendiente')} pts · Asignado: {String(previous?.puntaje_asignado ?? 'Pendiente')} pts</p>
          <Input label="Cantidad acreditada" type="number" min="0" step="0.001" value={d.quantity} onChange={e => change({ quantity: e.target.value })} />
          <Checkbox label="Aceptar calificación de este mérito" checked={d.accept} onChange={e => change({ accept: e.target.checked })} />
          <Input label="Puntaje expreso (opcional)" type="number" min="0" step="0.001" value={d.score} onChange={e => change({ score: e.target.value })} />
          <Textarea label="Justificación del puntaje expreso" required={d.score !== ''} value={d.reason} onChange={e => change({ reason: e.target.value })} />
        </section>
      })}
      {rubro.numero === 5 && concepts.map(c => {
        const d = testDecisions[c.key] ?? { proof: defaultProofFor(c), score: '', reason: '' }
        const effectiveProof = d.proof || defaultProofFor(c)
        const change = (patch: Partial<typeof d>) => setTestDecisions({ ...testDecisions, [c.key]: { ...d, ...patch } })
        return <section className="remote-record ui-stack" key={c.key}><h3>{c.label}</h3>
          {c.maxScore != null && <p className="ui-muted">Puntaje máximo: {String(c.maxScore)} pts</p>}
          <Select label="Prueba registrada" value={effectiveProof} required={d.score !== ''} onChange={e => change({ proof: e.target.value })}><option value="">Selecciona una prueba</option>{proofs.filter(p => p.denominacion === (c.idItem ? 'CLASE MAGISTRAL' : 'ENTREVISTA PERSONAL')).map(p => <option key={p.id} value={p.id}>{rowLabel(p)}</option>)}</Select>
          <Input label="Puntaje" type="number" min="0" max={c.maxScore != null ? String(c.maxScore) : undefined} step="0.001" value={d.score} onChange={e => change({ score: e.target.value })} /><Textarea label="Justificación" value={d.reason} onChange={e => change({ reason: e.target.value })} />
        </section>
      })}
      <FormFeedback error={error} /><div className="ui-inline"><Button type="submit">Guardar decisiones</Button><Button variant="secondary" onClick={() => void submit(true)}>Calcular propuestas</Button></div>
    </fieldset></form>
  </Panel>
}
function CloseForm({ api, id, close, saved }: { api: Api; id: number; close: () => void; saved: (v: Json) => void }) {
  const [numero, setNumero] = useState('')
  const [recommendation, setRecommendation] = useState('')
  const [content, setContent] = useState('')
  const [publish, setPublish] = useState(false)
  const [busy, setBusy] = useState(false)
  const lock = useRef(false)
  const [error, setError] = useState('')
  return <Modal title="Concluir evaluación" busy={busy} close={close}><Notice>El cierre emite un informe y bloquea la calificación posterior. Revisa los puntajes y los pendientes antes de confirmar.</Notice>
    <form className="ui-stack" onSubmit={async e => {
      e.preventDefault(); if (lock.current) return
      lock.current = true; setBusy(true); setError('')
      try { saved(await api.cerrar(id, { numero: Number(numero), recomendacion: recommendation.trim(), contenido: { observaciones: content.trim() }, publicar: publish })) }
      catch (e) { setError(e instanceof Error ? e.message : 'No se pudo concluir.') }
      finally { lock.current = false; setBusy(false) }
    }}><fieldset className="ui-stack" disabled={busy}>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Input label="Número de informe" required type="number" min="1" max="32767" value={numero} onChange={e => setNumero(e.target.value)} />
        <div className="ui-stack">
          <Checkbox label="Publicar el informe al concluir" checked={publish} onChange={e => setPublish(e.target.checked)} />
          {!publish && <p className="ui-muted">Si no se publica al concluir, el docente no verá el resultado hasta publicarlo desde Informes.</p>}
        </div>
      </div>
      <Textarea label="Recomendación sustentada" required value={recommendation} onChange={e => setRecommendation(e.target.value)} />
      <Textarea label="Observaciones del informe" value={content} onChange={e => setContent(e.target.value)} />
      <FormFeedback error={error} />
      <div className="ui-inline">
        <Button type="submit">Confirmar cierre y emitir informe</Button>
        <Button variant="secondary" onClick={close}>Cancelar</Button>
      </div>
    </fieldset></form></Modal>
}
