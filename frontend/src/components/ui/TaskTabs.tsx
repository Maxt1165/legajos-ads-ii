export type TaskTab = { id: string; label: string; href: string }

/** Links between pages, not interactive ARIA tab panels. */
export function TaskTabs({ label, items, active }: { label: string; items: readonly TaskTab[]; active: string | null }) {
  return <nav className="task-tabs" aria-label={label}>
    {items.map(item => <a key={item.id} href={item.href} aria-current={active === item.id ? 'page' : undefined}>{item.label}</a>)}
  </nav>
}
