'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { api } from '@/app/lib/api';
import { Factura, formatMXN } from '@/app/lib/types';

export default function DetalleFacturaPage() {
  const params = useParams<{ id: string }>();
  const facturaId = Number(params.id);

  const [factura, setFactura] = useState<Factura | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);

  // Estado del formulario y alertas de acciones
  const [montoPesos, setMontoPesos] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [revirtiendoId, setRevirtiendoId] = useState<number | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);
  const [exito, setExito] = useState<string | null>(null);

  const cargarFactura = useCallback(async () => {
    try {
      setErrorCarga(null);
      const data = await api.getFacturaById(facturaId);
      setFactura(data);
    } catch (err) {
      setErrorCarga(
        err instanceof Error ? err.message : 'Error al cargar la factura.',
      );
    } finally {
      setLoading(false);
    }
  }, [facturaId]);

  useEffect(() => {
    if (!Number.isInteger(facturaId) || facturaId <= 0) {
      setErrorCarga('El ID de la factura no es válido.');
      setLoading(false);
      return;
    }
    cargarFactura();
  }, [facturaId, cargarFactura]);

  async function handleAbonar(e: React.FormEvent) {
    e.preventDefault();
    setErrorAccion(null);
    setExito(null);

    const valor = Number(montoPesos);
    if (!Number.isFinite(valor) || valor <= 0) {
      setErrorAccion('Ingresa un monto válido mayor a $0.00.');
      return;
    }

    const montoCentavos = Math.round(valor * 100);

    try {
      setEnviando(true);
      await api.registrarAbono({ facturaId, monto: montoCentavos });
      setMontoPesos('');
      setExito('Abono registrado correctamente.');
      await cargarFactura();
    } catch (err) {
      setErrorAccion(
        err instanceof Error ? err.message : 'No se pudo registrar el abono.',
      );
    } finally {
      setEnviando(false);
    }
  }

  async function handleRevertir(abonoId: number, monto: number) {
    const confirmado = window.confirm(
      `¿Seguro que deseas revertir el abono #${abonoId} por ${formatMXN(monto)}?\n\nEsta acción agregará un movimiento de reverso y no se puede deshacer.`,
    );

    if (!confirmado) return;

    setErrorAccion(null);
    setExito(null);

    try {
      setRevirtiendoId(abonoId);
      await api.revertirAbono(abonoId);
      setExito(`Abono #${abonoId} revertido correctamente.`);
      await cargarFactura();
    } catch (err) {
      setErrorAccion(
        err instanceof Error ? err.message : 'No se pudo revertir el abono.',
      );
    } finally {
      setRevirtiendoId(null);
    }
  }

  if (loading) {
    return <p className="p-8 text-center text-gray-500">Cargando detalle...</p>;
  }

  if (errorCarga || !factura) {
    return (
      <main className="p-6 max-w-3xl mx-auto">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700 mb-4">
          {errorCarga || 'No se encontró la factura.'}
        </div>
        <Link href="/" className="text-blue-600 hover:underline">
          ← Volver a la lista de facturas
        </Link>
      </main>
    );
  }

  const movimientos = factura.movimientos ?? [];
  const idsRevertidos = new Set(
    movimientos
      .filter((m) => m.tipo === 'REVERSO' && m.movimientoOrigen)
      .map((m) => m.movimientoOrigen!.id),
  );

  return (
    <main className="p-6 max-w-3xl mx-auto space-y-6">
      <div>
        <Link href="/facturas" className="text-sm text-blue-600 hover:underline">
          ← Volver a la lista
        </Link>
        <h1 className="text-2xl font-bold mt-2">
          Factura #{factura.id}: {factura.concepto}
        </h1>
        <p className="text-gray-600">Cliente: {factura.cliente?.nombre}</p>
      </div>

      {/* Resumen de montos */}
      <div className="grid grid-cols-2 gap-4">
        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-xl font-semibold">{formatMXN(factura.total)}</p>
        </div>
        <div className="border rounded-lg p-4">
          <p className="text-sm text-gray-500">Saldo pendiente</p>
          <p className="text-xl font-bold">{formatMXN(factura.saldo)}</p>
        </div>
      </div>

      {/* Alertas amigables para el usuario */}
      {errorAccion && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {errorAccion}
        </div>
      )}
      {exito && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          {exito}
        </div>
      )}

      {/* Formulario para abonar */}
      <section className="border rounded-lg p-4">
        <h2 className="font-semibold mb-3">Registrar abono</h2>
        <form onSubmit={handleAbonar} className="flex gap-3 items-center">
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Ej. 250.00"
            value={montoPesos}
            onChange={(e) => setMontoPesos(e.target.value)}
            className="border rounded px-3 py-2 flex-1"
            required
          />
          <button
            type="submit"
            disabled={enviando || factura.saldo === 0}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
          >
            {enviando ? 'Guardando...' : 'Abonar'}
          </button>
        </form>
        {factura.saldo === 0 && (
          <p className="text-sm text-gray-500 mt-2">
            Esta factura ya está liquidada.
          </p>
        )}
      </section>

      {/* Historial de movimientos */}
      <section className="border rounded-lg p-4">
        <h2 className="font-semibold mb-3">Historial de movimientos</h2>
        {movimientos.length === 0 ? (
          <p className="text-gray-500 text-sm">Aún no hay movimientos.</p>
        ) : (
          <ul className="divide-y">
            {movimientos.map((mov) => {
              const esAbono = mov.tipo === 'ABONO';
              const yaRevertido = idsRevertidos.has(mov.id);

              return (
                <li
                  key={mov.id}
                  className="py-3 flex justify-between items-center"
                >
                  <div>
                    <p className="font-medium">
                      {mov.tipo} #{mov.id}
                      {mov.movimientoOrigen && (
                        <span className="text-sm text-gray-500 ml-2">
                          (revierte al abono #{mov.movimientoOrigen.id})
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(mov.createdAt).toLocaleString('es-MX')}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-semibold">
                      {esAbono ? '-' : '+'} {formatMXN(mov.monto)}
                    </span>

                    {esAbono && (
                      <button
                        type="button"
                        disabled={yaRevertido || revirtiendoId === mov.id}
                        onClick={() => handleRevertir(mov.id, mov.monto)}
                        className="text-sm px-3 py-1 rounded border border-red-300 text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        {yaRevertido
                          ? 'Revertido'
                          : revirtiendoId === mov.id
                            ? 'Revirtiendo...'
                            : 'Revertir'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}