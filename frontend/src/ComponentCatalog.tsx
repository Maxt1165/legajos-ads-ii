import { useState } from 'react'
import { ActionLink, Badge, Button, ButtonGroup, Checkbox, EmptyState, FormFeedback, Input, Notice, Panel, Select, TableContainer, TaskTabs, Textarea } from './components/ui'

export function ComponentCatalog() {
  const [accepted, setAccepted] = useState(false)
  const [name, setName] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [saved, setSaved] = useState(false)
  const [action, setAction] = useState('')
  const [sampleVisible, setSampleVisible] = useState(true)

  return (
    <div className="showcase">
      <header className="showcase__header">
        <span className="showcase__brand">LEGAJOS / UNP</span>
        <Badge tone="info">Sistema visual · v1.0</Badge>
      </header>
      <div className="showcase__intro ui-stack">
        <p className="ui-muted">BASE DE INTERFACES</p>
        <h2>Claridad en cada detalle.</h2>
        <p className="ui-muted">
          Una base común para organizar, revisar y acompañar el legajo docente.
          Superficies ligeras, acciones claras y espacio para lo esencial.
        </p>
      </div>
      <div className="showcase__grid">
        <Panel glass className="ui-stack" aria-labelledby="form-title">
          <Badge>Formulario</Badge>
          <h2 id="form-title">Datos del legajo</h2>
          <form
            className="ui-stack"
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              setAttempted(true)
              setSaved(Boolean(name.trim()))
            }}
          >
            <Input
              label="Nombre del docente"
              required
              autoComplete="name"
              placeholder="Nombre completo del docente"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                setSaved(false)
              }}
              error={
                attempted && !name.trim()
                  ? 'Ingresa el nombre del docente.'
                  : undefined
              }
              hint="Utiliza el nombre completo del docente."
            />
            <Select label="Modalidad del proceso" defaultValue="ratificacion">
              <option value="ratificacion">Ratificación</option>
              <option value="promocion">Promoción</option>
            </Select>
            <Textarea
              label="Observaciones"
              placeholder="Añade información relevante…"
            />
            <ButtonGroup label="Acciones del formulario">
              <Button type="submit">Guardar</Button>
              <Button
                variant="secondary"
                type="reset"
                onClick={() => {
                  setName('')
                  setSaved(false)
                  setAttempted(false)
                }}
              >
                Limpiar
              </Button>
            </ButtonGroup>
            <p role="status" className="ui-field__hint">
              {saved
                ? 'Datos registrados.'
                : 'Completa el nombre del docente.'}
            </p>
          </form>
        </Panel>
        <div className="ui-stack">
          <Panel className="ui-stack" aria-labelledby="palette-title">
            <h2 id="palette-title">Una paleta serena</h2>
            <p className="ui-muted">
              Azul petróleo, grises fríos y blanco. El color acentúa la
              información.
            </p>
            <div className="ui-inline">
              <Badge tone="info">Petróleo · #17627D</Badge>
              <Badge>Fondo · #EDF2F5</Badge>
              <Badge>Texto · #203342</Badge>
            </div>
          </Panel>
          <Panel className="ui-stack" aria-labelledby="actions-title">
            <h2 id="actions-title">Acciones y estados</h2>
            <ButtonGroup label="Variantes visuales">
              <Button onClick={() => setAction('Acción principal ejecutada en el catálogo.')}>Principal</Button>
              <Button variant="secondary" onClick={() => setAction('Acción secundaria ejecutada en el catálogo.')}>Secundaria</Button>
              <Button variant="ghost" onClick={() => setAction('Acción discreta ejecutada en el catálogo.')}>Discreta</Button>
              <Button variant="danger" disabled={!sampleVisible} onClick={() => { setSampleVisible(false); setAction('Registro eliminado. Puedes restaurarlo.') }}>Eliminar</Button>
              <Button disabled>No disponible</Button>
            </ButtonGroup>
            {sampleVisible ? <p>Registro del catálogo de componentes.</p> : <Button variant="secondary" onClick={() => { setSampleVisible(true); setAction('Registro restaurado.') }}>Restaurar registro</Button>}
            {action && <Notice>{action}</Notice>}
            <div className="ui-inline">
              <Badge>Borrador</Badge>
              <Badge tone="info">En revisión</Badge>
              <Badge tone="success">Completado</Badge>
              <Badge tone="warning">Pendiente</Badge>
              <Badge tone="danger">Requiere corrección</Badge>
            </div>
          </Panel>
        </div>
      </div>
      <Panel className="ui-stack" aria-labelledby="feedback-title">
        <h2 id="feedback-title">Avisos y estados vacíos</h2>
        <Notice tone="success">
          La información se registró correctamente.
        </Notice>
        <Notice tone="warning">
          Revisa la documentación antes de continuar.
        </Notice>
        <EmptyState title="Sin registros">
          <p>
            Los registros aparecerán aquí cuando completes la primera operación.
          </p>
        </EmptyState>
      </Panel>
      <Panel className="ui-stack" aria-labelledby="shared-controls-title">
        <h2 id="shared-controls-title">Controles compartidos</h2>
        <Checkbox label="Confirmar revisión" checked={accepted} onChange={event => setAccepted(event.target.checked)}
          hint="La etiqueta también activa la casilla." />
        <FormFeedback message={accepted ? 'Revisión confirmada en el catálogo.' : undefined} />
        <TaskTabs label="Secciones del catálogo" active="controls" items={[
          { id: 'controls', label: 'Controles', href: '#/sistema-visual' },
          { id: 'home', label: 'Inicio', href: '#/inicio' },
        ]} />
        <ActionLink variant="secondary" href="#/inicio">Volver al inicio</ActionLink>
        <TableContainer label="Tabla de componentes, desplazable">
          <table className="data-table"><caption>Semántica compartida</caption><thead><tr><th scope="col">Componente</th><th scope="col">Uso</th></tr></thead>
            <tbody><tr><th scope="row">Button</th><td>Ejecutar acciones</td></tr><tr><th scope="row">ActionLink</th><td>Navegar o descargar</td></tr></tbody>
          </table>
        </TableContainer>
      </Panel>
      <footer className="showcase__footer ui-muted">
        Legajos · Guía de componentes. Los estados ilustrados no definen el
        flujo normativo.
      </footer>
    </div>
  )
}
