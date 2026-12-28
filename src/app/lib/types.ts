export interface Cliente {
  id: number;
  nombre: string;
  telefono: string;
  correo: string;
}

export type TipoMovimiento = 'ABONO' | 'REVERSO';

export interface Movimiento {
  id: number;
  tipo: TipoMovimiento;
  monto: number;
  createdAt: string;
  movimientoOrigen?: Movimiento | null;
}

export interface Factura {
  id: number;
  concepto: string;
  total: number;
  saldo: number;
  createdAt: string;
  cliente: Cliente;
  movimientos?: Movimiento[];
}

export interface CreateAbonoDto {
  facturaId: number;
  monto: number;
}

// Convierte centavos (ej. 75000) a formato legible (ej. "$750.00")
export function formatMXN(centavos: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(centavos / 100);
}