import type { ReactNode, Ref } from 'react'
import type { RouteId } from '../../app/navigation'
import { href, menuFor, routes } from '../../app/navigation'
import type { Account, Role } from '../../features/admin/model'
import { initials } from '../../lib/text'
import { Badge, Button, Notice } from '../ui'

type Props = {
  actor: Account; role: Role; view: RouteId | null; menuActive: RouteId | null;
  active?: (typeof routes)[number]; mobileMenu: boolean; setMobileMenu: (open: boolean) => void;
  titleRef: Ref<HTMLHeadingElement>; notice: string; pendingObservations: number;
  signOut: () => Promise<void>; children: ReactNode;
}
export function WorkspaceLayout({ actor, role, view, menuActive, active, mobileMenu, setMobileMenu, titleRef, notice, pendingObservations, signOut, children }: Props) {
  return <div className="workspace-shell">
    <a className="skip-link" href="#main-content" onClick={event => {
      event.preventDefault(); document.getElementById('main-content')?.focus()
    }}>Saltar al contenido</a>
    <aside id="main-navigation" className={`sidebar ${mobileMenu ? 'sidebar--open' : ''}`} aria-label="Navegación principal">
      <a className="brand" href={href('inicio')}>
        <span className="brand-symbol" aria-hidden="true">L</span>
        <span>Legajos<span className="brand-subtitle">UNIVERSIDAD NACIONAL DE PIURA</span></span>
      </a>
      <div className="sidebar-caption">{role === 'Docente' ? 'MI ESPACIO' : role === 'Administrador' ? 'ADMINISTRACIÓN' : 'EVALUACIÓN DOCENTE'}</div>
      <nav className="sidebar-nav" aria-label="Menú principal">
        {menuFor(role).map(id => <a key={id} href={href(id)}
          className={`nav-link ${menuActive === id ? 'is-active' : ''}`} aria-current={menuActive === id ? 'page' : undefined}>
          <span className="nav-dot" aria-hidden="true" />{routes.find(r => r.id === id)!.title}
          {id === 'subsanacion' && pendingObservations > 0 &&
            <Badge tone="warning">{pendingObservations}</Badge>}
        </a>)}
      </nav>
      <div className="sidebar-bottom">
        <Button variant="ghost" onClick={() => { void signOut() }}>Cerrar sesión</Button>
        <a href={href('componentes')} className={`nav-link ${view === 'componentes' ? 'is-active' : ''}`}
          aria-current={view === 'componentes' ? 'page' : undefined}><span aria-hidden="true">◈</span>Identidad visual</a>
        <div className="sidebar-person">
          <span className="avatar" aria-hidden="true">{initials(actor.name)}</span>
          <div><strong>{actor.name}</strong><span>{role}</span></div>
        </div>
      </div>
    </aside>
    <div className="workspace-main">
      <header className="topbar">
        <div className="ui-inline">
          <Button variant="ghost" className="mobile-menu" aria-expanded={mobileMenu} aria-controls="main-navigation"
            onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? 'Cerrar menú' : 'Menú'}</Button>
          <p><a href={href('inicio')}>Legajos</a><span aria-hidden="true"> / </span>{active?.title ?? 'Página no encontrada'}</p>
        </div>
        <div className="ui-inline">
          <span className="ui-muted">{actor.name} · {role}</span>
          <Button variant="secondary" onClick={() => { void signOut() }}>Cerrar sesión</Button>
        </div>
      </header>
      <main id="main-content" className="workspace-content" tabIndex={-1}>
        <div className="page-heading">
          <div>
            <p className="eyebrow">{role === 'Docente' ? 'PORTAL DOCENTE' : role === 'Administrador' ? 'ADMINISTRACIÓN' : 'COMISIÓN EVALUADORA'}</p>
            <h1 ref={titleRef} tabIndex={-1}>{active?.title ?? 'Página no encontrada'}</h1>
            <p className="ui-muted">{active?.description}</p>
          </div>
          <span className="process-label">UNP</span>
        </div>
        {notice && <Notice tone="warning">{notice}</Notice>}
        {children}
        <footer className="workspace-footer">
          <span>Legajos · Universidad Nacional de Piura</span>
          <span>Facultad de Ingeniería Industrial</span>
        </footer>
      </main>
    </div>
  </div>
}
