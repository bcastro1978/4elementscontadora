import type { Metadata } from 'next'
import { Fraunces, DM_Sans } from 'next/font/google'
import '@/styles/globals.css'
import { LanguageProvider } from '@/context/language-context'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { WhatsAppButton } from '@/components/whatsapp-button'

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: '4 Elements Contadora – Luxury Balinese Eco-Luxe Resort in Panama',
  description:
    'A Balinese-inspired Eco-Luxe island resort perched on a 6m clifftop above a private reef-protected beach in Contadora Island, Pearl Islands, Panama.',
  keywords: [
    '4 Elements Contadora',
    'Contadora Island',
    'Isla Contadora',
    'Panama luxury resort',
    'Pearl Islands Panama',
    'Balinese resort Panama',
    'Contadora weddings',
  ],
  icons: {
    icon: 'https://4elementscontadora.com/wp-content/uploads/2020/05/cropped-FOUR_logo-favicon-2-270x270.png',
  },
  openGraph: {
    title: '4 Elements Contadora | Luxury Balinese Resort Compound in Panama',
    description:
      'Reset, Reconnect & Reinvigorate at our Balinese-inspired Eco-Luxe compound on Contadora Island, Panama.',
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
    <html
      lang="es"
      className={`${fraunces.variable} ${dmSans.variable} scroll-smooth`}
    >
      <body className="flex min-h-screen flex-col bg-[#f3ebdd] text-[#1a2421] antialiased">
        <LanguageProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppButton />
        </LanguageProvider>
      </body>
    </html>
  )
}
