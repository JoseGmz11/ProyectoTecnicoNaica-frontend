import { Cliente, CreateAbonoDto, Factura, Movimiento } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3030';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    cache: 'no-store', // Asegura traer siempre el saldo actualizado
    ...options,
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    const mensaje = Array.isArray(errorData.message)
      ? errorData.message.join(', ')
      : errorData.message || `Error ${res.status}: ${res.statusText}`;
    throw new Error(mensaje);
  }

  return res.json();
}

export const api = {
  // Clientes
  getClientes: () => request<Cliente[]>('/cliente'),

  // Facturas
  getFacturas: () => request<Factura[]>('/factura'),
  getFacturaById: (id: number) => request<Factura>(`/factura/${id}`),

  // Movimientos
  registrarAbono: (dto: CreateAbonoDto) =>
    request<Movimiento & { saldo: number }>('/movimiento/abono', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),

  revertirAbono: (abonoId: number) =>
    request<Movimiento>(`/movimiento/${abonoId}/reverso`, {
      method: 'POST',
    }),
};