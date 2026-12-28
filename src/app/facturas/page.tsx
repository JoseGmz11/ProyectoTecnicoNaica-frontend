'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/app/lib/api';
import { Factura, formatMXN } from '@/app/lib/types';

export default function ListaFacturasPage() {
  const [facturas, setFacturas] = useState<Factura[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .getFacturas()
      .then(setFacturas)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="py-8 text-center text-gray-500">Cargando facturas...</p>;
  }

  return (
    <section>
      <h1 className="text-2xl font-bold mb-6">Lista de Facturas</h1>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          <strong>No se pudieron cargar las facturas:</strong> {error}
        </div>
      )}

      {!error && facturas.length === 0 ? (
        <p className="text-gray-500">No hay facturas registradas aún.</p>
      ) : (
        <div className="overflow-x-auto bg-white border rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 border-b text-sm text-gray-600">
              <tr>
                <th className="p-4">Cliente</th>
                <th className="p-4">Concepto</th>
                <th className="p-4 text-right">Total</th>
                <th className="p-4 text-right">Saldo</th>
                <th className="p-4 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {facturas.map((factura) => (
                <tr key={factura.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium">{factura.cliente?.nombre}</td>
                  <td className="p-4 text-gray-600">{factura.concepto}</td>
                  <td className="p-4 text-right">{formatMXN(factura.total)}</td>
                  <td className="p-4 text-right font-semibold">
                    {formatMXN(factura.saldo)}
                  </td>
                  <td className="p-4 text-center">
                    <Link
                      href={`/facturas/${factura.id}`}
                      className="text-blue-600 hover:underline font-medium"
                    >
                      Ver detalle
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}