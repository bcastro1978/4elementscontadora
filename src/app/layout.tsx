import type { Metadata } from 'next'
import '@/styles/globals.css'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { WhatsAppButton } from '@/components/whatsapp-button'

export const metadata: Metadata = {
  title: '4 Elements Contadora | Exclusive Boutique Resort - Contadora Island, Panama',
  description:
    'Santuario boutique de lujo en Isla Contadora, Panamá. Alquiler de complejo completo (26 personas), 2 villas privadas y 4 suites ecológicas frente al mar.',
  keywords: [
    '4 Elements Contadora',
    'Contadora Island',
    'Isla Contadora',
    'Panama luxury rentals',
    'Pearl Islands Panama',
    'Archipiélago de Las Perlas',
    'Bodas en Isla Contadora',
  ],
  openGraph: {
    title: '4 Elements Contadora | Santuario de Lujo en Isla Contadora',
    description:
      'Reserva tu estancia o el complejo exclusivo en Isla Contadora con 4 Elements. Naturaleza, serenidad y exclusividad.',
    url: 'https://4elementscontadora.com',
    siteName: '4 Elements Contadora',
    locale: 'es_PA',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className="flex min-h-screen flex-col bg-[#FDFBF7] text-[#2A2826] antialiased">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppButton />
      </body>
    </html>
  )
}
