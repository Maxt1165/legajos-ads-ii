// Contratos de autenticación y administración de cuentas del esquema app.
// Los nuevos recursos y procedimientos se definen en resources.ts.
export interface Usuario {
  id: number
  nombre: string
  nombre_usuario: string
  correo_institucional: string | null
  rol: string
  es_administrador: boolean
  activo: boolean
  docente_id: number | null
}
export interface UsuarioEntrada {
  nombre_usuario: string
  password: string | null
  rol: string
  activo: boolean
  docente_id: number | null
}
export interface Rol { id: number; nombre: string }
export interface Docente {
  id: number
  nombres: string
  apellidos: string
  categoria: string
  dni: string
  modalidad: string
  regimen: string | null
  fecha_nombramiento: string
  departamento: string
  correo_institucional: string
}
export interface UsuarioAutenticado {
  usuario_id: number
  sesion_id: number
  nombre: string
  rol_activo: string
  es_administrador: boolean
  docente_id: number | null
}
export interface LoginResponse {
  usuario: { id: number; nombre: string }
  rol_activo: string
  roles: string[]
}
