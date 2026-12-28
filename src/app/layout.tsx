import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: 'Sistema de Facturas',
  description: 'Gestión de facturas, abonos y reversos',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <header className="bg-white border-b">
          <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
            <Link href="/" className="font-bold text-lg">
              Facturación
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/facturas" className="text-gray-600 hover:text-blue-600">
                Facturas
              </Link>
            </nav>
          </div>
        </header>

        <main className="max-w-4xl mx-auto p-6">{children}</main>
      </body>
    </html>
  );
}