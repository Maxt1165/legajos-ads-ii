import { useState } from 'react'
import { href } from '../../app/navigation'
import { AttachmentList } from '../../components/files/AttachmentList'
import { Badge, Button, ButtonGroup, EmptyState, FormFeedback, Input, Notice, Panel, Textarea } from '../../components/ui'
import { date, rubric } from '../evaluation/model'
import type { Attachment, Records } from './model'
import { canSendCorrections, readAttachment } from './model'

export function Observations({ records, save, correction, locked = false }: { records: Records; save: (next: Records) => void; correction: boolean; locked?: boolean }) {
  const [selected, setSelected] = useState(records.observations.find(o => !o.resolved)?.id ?? records.observations[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState<Record<string, { correction: string; files: Attachment[] }>>({})
  const observation = records.observations.find(o => o.id === selected)
  const pending = records.observations.filter(o => !o.sent && !o.resolved && !o.superseded)
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' })
  const hasUnsavedChanges = Object.entries(draft).some(([id, value]) => {
    const saved = records.observations.find(o => o.id === id)
    return !!saved && (value.correction !== saved.correction || JSON.stringify(value.files) !== JSON.stringify(saved.files))
  })
  const canSend = canSendCorrections(records, today, hasUnsavedChanges)
  const readOnly = locked || !observation || !!observation.sent || !!observation.resolved || !!observation.superseded || !observation.deadline || observation.deadline < today
  const current = observation ? draft[observation.id] ?? observation : null
  return <Panel className="ui-stack" aria-labelledby="observations-title">
    <div className="section-heading">
      <h2 id="observations-title">{correction ? 'Corregir observaciones' : 'Estado y observaciones'}
      </h2>
      <Badge tone={records.presented ? 'info' : 'neutral'}>{records.observations.some(o => !o.resolved) ? 'Con observaciones' : records.presented ? 'Presentado' : 'Borrador'}
      </Badge>
    </div>
    {records.correctionSent && <Notice>Última subsanación enviada: {date(records.correctionSent)}. Cada observación muestra la decisión de la comisión.</Notice>}
    {records.observations.length === 0 && <EmptyState title="No tienes observaciones documentales">Las observaciones de la comisión aparecerán aquí cuando sean registradas.</EmptyState>}
    {rubric.map(([label], index) => {
      const observations = records.observations.filter(o => o.rubric === index)
      return observations.length > 0 && <fieldset className="observation-group" key={label}>
        <legend>{index + 1}. {label}</legend>
        <div className="ui-inline">{observations.map(o => <Button key={o.id} variant={selected === o.id ? 'primary' : 'secondary'} onClick={() => setSelected(o.id)} aria-pressed={selected === o.id}>
          {o.title} · {o.resolved ? 'Revisada' : o.sent ? 'Enviada · pendiente de revisión' : 'Pendiente'}
        </Button>)}</div>
      </fieldset>
    })}
    {observation && current && <Panel className="ui-stack">
      <p className="eyebrow">DOCUMENTO OBSERVADO</p>
      <h3>{observation.title}
      </h3>
      <p>{observation.detail}
      </p>
      <p>Rubro: {rubric[observation.rubric]?.[0]}
      </p>
      <p>Registro: {observation.registered} · Vencimiento comunicado: {observation.deadline || 'Por comunicar'}
      </p>
      {correction && !readOnly && <>
        <Textarea label="Respuesta a la observación" hint="Describe la aclaración o la corrección que presentas para este documento." required value={current.correction} onChange={e => setDraft({ ...draft, [observation.id]: { correction: e.target.value, files: current.files } })} />
        <Input label="Archivo de la respuesta" hint="Adjunta la versión que acompaña tu corrección." type="file" accept="application/pdf,image/png,image/jpeg" disabled={busy} onChange={async e => {
          const file = e.target.files?.[0]; if (!file) return
          setBusy(true); setError('')
          try { const attachment = await readAttachment(file, (current.files.at(-1)?.version ?? observation.evidenceVersion ?? 1) + 1); setDraft(v => ({ ...v, [observation.id]: { correction: v[observation.id]?.correction ?? observation.correction, files: [...(v[observation.id]?.files ?? observation.files), attachment] } })) }
          catch (cause) { setError((cause as Error).message) } finally { setBusy(false) }
        }} />
        <ButtonGroup label="Guardar respuesta">
          <Button disabled={busy} onClick={() => {
            try { save({ ...records, observations: records.observations.map(o => o.id === observation.id ? { ...o, correction: current.correction, files: current.files } : o) }) }
            catch (cause) { setError((cause as Error).message); return }
            setError(''); setMessage('Borrador de correcciones guardado. Aún no se ha enviado.')
          }}>Guardar correcciones</Button>
        </ButtonGroup>
      </>}
      {observation.correction && readOnly && <p>Respuesta: {observation.correction}
      </p>}
      {observation.deadline && observation.deadline < today && !observation.sent && !observation.resolved && <Notice tone="warning">El plazo comunicado ha vencido. Consulta a la comisión evaluadora.</Notice>}
      <AttachmentList files={current.files} />
      {!correction && !observation.resolved && !observation.sent && <a href={href('subsanacion')}>Preparar subsanación</a>}
    </Panel>}
    {correction && pending.length > 0 && <>
      <p className="ui-muted">Guarda las correcciones de cada observación antes de enviarlas y revisa la fecha de vencimiento comunicada.</p>
      <Button disabled={locked || !canSend || busy} onClick={() => {
        const sent = new Date().toISOString()
        try { save({ ...records, correctionSent: sent, observations: records.observations.map(o => !o.resolved && !o.sent && !o.superseded ? { ...o, sent } : o) }) }
        catch (cause) { setError((cause as Error).message); return }
        setError(''); setDraft({}); setMessage('Subsanación enviada a la comisión para revisión.')
      }}>Enviar subsanación</Button>
    </>}
    <FormFeedback error={error} message={message} />
  </Panel>
}

