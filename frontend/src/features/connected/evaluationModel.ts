import type { Row, Rubro } from '../../api/resources.ts'
export function belongsToRubro(presentation: Row, rubro: Rubro) {
  return rubro.subrubros.some(s => s.id === presentation.id_sub_rubro || s.items.some(i => i.id === presentation.id_item))
}
