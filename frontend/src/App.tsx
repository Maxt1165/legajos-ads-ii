import { useState } from 'react'
import { Badge, Button, ButtonGroup, Input, Panel, Select, Textarea } from './components/ui'

function App() {
  const [name, setName] = useState('')
  const [attempted, setAttempted] = useState(false)
  const [saved, setSaved] = useState(false)

  return <main className="showcase">
    <header className="showcase__header"><span className="showcase__brand">LEGAJOS / UNP</span><Badge tone="info">Sistema visual · v1.0</Badge></header>
    <div className="showcase__intro ui-stack"><p className="ui-muted">BASE DE INTERFACES</p><h1>Claridad en cada detalle.</h1><p className="ui-muted">Una base común para organizar, revisar y acompañar el legajo docente. Superficies ligeras, acciones claras y espacio para lo esencial.</p></div>
    <div className="showcase__grid">
      <Panel glass className="ui-stack" aria-labelledby="form-title">
        <Badge>Ejemplo interactivo</Badge><h2 id="form-title">Datos del legajo</h2><p className="ui-muted">Esta muestra no almacena información.</p>
        <form className="ui-stack" noValidate onSubmit={event => { event.preventDefault(); setAttempted(true); setSaved(Boolean(name.trim())) }}>
          <Input label="Nombre del docente (obligatorio)" required autoComplete="name" placeholder="Ej. Ana Torres" value={name} onChange={event => { setName(event.target.value); setSaved(false) }} error={attempted && !name.trim() ? 'Ingresa el nombre del docente.' : undefined} hint="Utiliza el nombre completo del docente." />
          <Select label="Modalidad del proceso" defaultValue="ratificacion"><option value="ratificacion">Ratificación</option><option value="promocion">Promoción</option></Select>
          <Textarea label="Observaciones" placeholder="Añade información relevante…" />
          <ButtonGroup label="Acciones del ejemplo"><Button type="submit">Guardar ejemplo</Button><Button variant="secondary" type="reset" onClick={() => { setName(''); setSaved(false); setAttempted(false) }}>Limpiar</Button></ButtonGroup>
          <p role="status" className="ui-field__hint">{saved ? 'Ejemplo guardado en esta vista. No se envió al servidor.' : 'Completa el nombre y prueba la validación.'}</p>
        </form>
      </Panel>
      <div className="ui-stack">
        <Panel className="ui-stack" aria-labelledby="palette-title"><h2 id="palette-title">Una paleta serena</h2><p className="ui-muted">Azul petróleo, grises fríos y blanco. El color acentúa la información.</p><div className="ui-inline"><Badge tone="info">Petróleo · #17627D</Badge><Badge>Fondo · #EDF2F5</Badge><Badge>Texto · #203342</Badge></div></Panel>
        <Panel className="ui-stack" aria-labelledby="actions-title"><h2 id="actions-title">Acciones y estados</h2><ButtonGroup label="Variantes visuales"><Button>Principal</Button><Button variant="secondary">Secundaria</Button><Button variant="ghost">Discreta</Button><Button variant="danger">Eliminar</Button><Button disabled>No disponible</Button></ButtonGroup><p className="ui-field__hint">Muestra visual: estos botones no ejecutan operaciones.</p><div className="ui-inline"><Badge>Borrador</Badge><Badge tone="info">En revisión</Badge><Badge tone="success">Completado</Badge><Badge tone="warning">Pendiente</Badge><Badge tone="danger">Requiere corrección</Badge></div></Panel>
      </div>
    </div>
    <footer className="showcase__footer ui-muted">Legajos · Guía de componentes. Los estados ilustrados no definen el flujo normativo.</footer>
  </main>
}

export default App
