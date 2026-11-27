import type { ReactNode } from 'react'
import type { Row } from '../../api/resources.ts'
import { Select } from '../../components/ui'
import { departmentsOfFaculty, emptyOrgSelection, emptyRubricSelection, itemsOfSubrubro, subrubrosOfRubro } from './cascade.ts'
import type { OrgSelection, RubricSelection } from './cascade.ts'

const optionLabel = (row: Row) => String(row.nombre ?? row.denominacion ?? row.descripcion ?? row.numero ?? row.id)

export function OrgFilters({ facultades, departamentos, value, onChange, extra }: {
  facultades: Row[]
  departamentos: Row[]
  value: OrgSelection
  onChange: (value: OrgSelection) => void
  extra?: ReactNode
}) {
  return <div className="org-filters-grid">
    <Select label="Facultad" value={value.facultad} onChange={e => onChange({ ...emptyOrgSelection, facultad: e.target.value })}>
      <option value="">Todas las facultades</option>
      {facultades.map(f => <option key={f.id} value={String(f.id)}>{optionLabel(f)}</option>)}
    </Select>
    <Select label="Departamento" value={value.departamento} disabled={!value.facultad} onChange={e => onChange({ ...value, departamento: e.target.value })}>
      <option value="">{value.facultad ? 'Todos los departamentos' : 'Elige primero una facultad'}</option>
      {departmentsOfFaculty(departamentos, value.facultad).map(d => <option key={d.id} value={String(d.id)}>{optionLabel(d)}</option>)}
    </Select>
    {extra}
  </div>
}

export function RubricFilters({ rubros, subrubros, items, value, onChange, showSubrubro = true, showItem = true }: {
  rubros: Row[]
  subrubros: Row[]
  items: Row[]
  value: RubricSelection
  onChange: (value: RubricSelection) => void
  showSubrubro?: boolean
  showItem?: boolean
}) {
  return <div className="org-filters-grid">
    <Select label="Rubro" value={value.rubro} onChange={e => onChange({ ...emptyRubricSelection, rubro: e.target.value })}>
      <option value="">Todos los rubros</option>
      {rubros.map(r => <option key={r.id} value={String(r.id)}>{r.numero != null ? `${String(r.numero)}. ` : ''}{optionLabel(r)}</option>)}
    </Select>
    {showSubrubro && <Select label="Subrubro" value={value.subrubro} disabled={!value.rubro} onChange={e => onChange({ ...value, subrubro: e.target.value, item: '' })}>
      <option value="">{value.rubro ? 'Todos los subrubros' : 'Elige primero un rubro'}</option>
      {subrubrosOfRubro(subrubros, value.rubro).map(s => <option key={s.id} value={String(s.id)}>{optionLabel(s)}</option>)}
    </Select>}
    {showItem && (!value.subrubro || itemsOfSubrubro(items, value.subrubro).length > 0) && (
      <Select label="Ítem" value={value.item} disabled={!value.subrubro} onChange={e => onChange({ ...value, item: e.target.value })}>
        <option value="">{value.subrubro ? 'Todos los ítems' : 'Elige primero un subrubro'}</option>
        {itemsOfSubrubro(items, value.subrubro).map(i => <option key={i.id} value={String(i.id)}>{optionLabel(i)}</option>)}
      </Select>
    )}
  </div>
}
