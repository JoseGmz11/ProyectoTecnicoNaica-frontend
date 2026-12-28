import Link from 'next/link';

export default function HomePage() {
  return (
    <section className="py-12 text-center space-y-4">
      <h1 className="text-3xl font-bold">Sistema de Facturación</h1>
      <p className="text-gray-600">
        Consulta el estado de cuenta de tus clientes, registra abonos y gestiona reversos.
      </p>
      <div className="pt-2">
        <Link
          href="/facturas"
          className="inline-block bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 font-medium"
        >
          Ver lista de facturas
        </Link>
      </div>
    </section>
  );
}