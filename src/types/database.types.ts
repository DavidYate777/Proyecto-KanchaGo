export type RoleName = 'ADMIN' | 'CLIENTE';

export interface Rol {
  id: number;
  nombre: RoleName;
  descripcion: string | null;
}

export interface Estado {
  id: number;
  nombre: string;
  modulo: string;
  descripcion: string | null;
}

export interface Usuario {
  id: number;
  rol_id: number;
  rol_nombre: RoleName;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  activo: boolean;
}

export interface Cancha {
  id: number;
  estado_id: number;
  nombre: string;
  tipo: string;
  precio_hora: number;
  techada: boolean;
  descripcion: string | null;
  estados?: Estado;
}

export interface Horario {
  id: number;
  estado_id: number;
  hora_inicio: string;
  hora_fin: string;
  etiqueta: string;
  es_horario_nocturno: boolean;
}

export interface Reservacion {
  id: number;
  usuario_id: number;
  cancha_id: number;
  horario_id: number;
  estado_id: number;
  fecha_reserva: string;
  monto_total: number;
  notas: string | null;
  creado_en: string;
  canchas?: Cancha;
  horarios?: Horario;
  estados?: Estado;
  usuarios?: Pick<Usuario, 'id' | 'nombre' | 'apellido' | 'email' | 'telefono'>;
}
