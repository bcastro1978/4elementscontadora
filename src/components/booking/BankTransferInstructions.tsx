'use client'

import React, { useState } from 'react'
import { Check, Copy, Info } from 'lucide-react'
import { formatUSD } from './types'

interface BankTransferInstructionsProps {
  locale: 'es' | 'en' | 'pt'
  amount: number
  currency?: string
  reservationCode: string
  guestEmail: string
}

const BANK_DETAILS_TEXT =
  '4 Elements Resorts inc Banco General S.A. (Panama) Cuenta de Ahorros 04-33-00-003958-9 SWIFT BAGEPAPA Isla Contadora Calle Urraca, Saboga, Panama YAPPY @contadora4elements ZELLE 3057997495 o elyons@ebdpanama.com Venmo elyons@ebdpanama.com Zelle y Venmo a/n Emanuel Lyons Morgan'

export function BankTransferInstructions({
  locale,
  amount,
  currency = 'USD',
  reservationCode,
  guestEmail,
}: BankTransferInstructionsProps) {
  const [copiedBank, setCopiedBank] = useState(false)
  const [copiedAmount, setCopiedAmount] = useState(false)

  const contactPhone = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || '+507 6931-3558'
  const formattedAmount = formatUSD(amount)

  const copyText = async (text: string, target: 'bank' | 'amount') => {
    try {
      await navigator.clipboard.writeText(text)
      if (target === 'bank') {
        setCopiedBank(true)
        setTimeout(() => setCopiedBank(false), 2000)
      } else {
        setCopiedAmount(true)
        setTimeout(() => setCopiedAmount(false), 2000)
      }
    } catch {
      // Clipboard no disponible
    }
  }

  return (
    <div className="space-y-3 text-left my-4">
      <p className="text-xs text-[#1d3a32] leading-relaxed">
        {locale === 'es' ? (
          <>
            Para finalizar tu reserva (<b>{reservationCode}</b>), realiza la transferencia por{' '}
            <b>
              {currency} ${formattedAmount}
            </b>{' '}
            usando los datos de abajo (también enviados a <b>{guestEmail}</b>) y{' '}
            <b>remite el comprobante de pago al número de contacto {contactPhone}</b>.
          </>
        ) : locale === 'pt' ? (
          <>
            Para finalizar sua reserva (<b>{reservationCode}</b>), faça a transferência de{' '}
            <b>
              {currency} ${formattedAmount}
            </b>{' '}
            usando os dados abaixo (enviados para <b>{guestEmail}</b>) e{' '}
            <b>envie o comprovante para o contato {contactPhone}</b>.
          </>
        ) : (
          <>
            To finalize your reservation (<b>{reservationCode}</b>), make a{' '}
            <b>
              {currency} ${formattedAmount}
            </b>{' '}
            payment using the details below (also emailed to <b>{guestEmail}</b>) and{' '}
            <b>send your payment receipt to our contact number {contactPhone}</b>.
          </>
        )}
      </p>

      <div className="rounded-xl bg-[#eef6fc] border border-[#cde3f5] p-3.5 flex gap-2.5 text-xs text-[#1e3a5f]">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#2b6cb0]" />
        <div>
          <span className="font-bold block">
            {locale === 'es'
              ? 'Sobre la confirmación de la reserva'
              : locale === 'pt'
                ? 'Sobre a confirmação da reserva'
                : 'About reservation confirmation'}
          </span>
          <span>
            {locale === 'es'
              ? 'Tu reserva se confirmará por correo y WhatsApp una vez que validemos la recepción del comprobante y el pago.'
              : locale === 'pt'
                ? 'Sua reserva será confirmada por e-mail e WhatsApp após validarmos o comprovante e o pagamento.'
                : 'Your reservation will be confirmed upon receipt of payment and transfer proof by the host.'}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-[#f7f7f8] border border-[#e5e7eb] divide-y divide-[#e5e7eb] text-xs">
        <div className="p-4 flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-[#5d6b66] block">
              {locale === 'es'
                ? 'Datos de cuenta bancaria / pagos'
                : locale === 'pt'
                  ? 'Dados da conta bancária'
                  : 'Bank account details'}
            </span>
            <p className="text-[#1a2421] leading-relaxed font-medium">
              4 Elements Resorts inc Banco General S.A. (Panama) Cuenta de Ahorros
              <br />
              <span className="font-mono">04-33-00-003958-9</span> · SWIFT{' '}
              <span className="font-mono">BAGEPAPA</span>
              <br />
              Isla Contadora Calle Urraca, Saboga, Panama
              <br />
              <strong>YAPPY:</strong> @contadora4elements
              <br />
              <strong>ZELLE:</strong> 3057997495 o elyons@ebdpanama.com
              <br />
              <strong>Venmo:</strong> elyons@ebdpanama.com
              <br />
              <span className="text-[11px] text-[#5d6b66]">
                Zelle y Venmo a/n Emanuel Lyons Morgan
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => copyText(BANK_DETAILS_TEXT, 'bank')}
            aria-label="Copiar datos bancarios"
            className="p-2 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[#374151] shrink-0 cursor-pointer"
          >
            {copiedBank ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>

        <div className="p-4 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold text-[#5d6b66] block">
              {locale === 'es'
                ? 'Monto a transferir'
                : locale === 'pt'
                  ? 'Valor a transferir'
                  : 'Amount'}
            </span>
            <span className="text-sm font-bold text-[#1d3a32]">
              {currency} ${formattedAmount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => copyText(String(amount), 'amount')}
            aria-label="Copiar monto"
            className="p-2 rounded-lg border border-[#d1d5db] bg-white hover:bg-[#f3f4f6] text-[#374151] shrink-0 cursor-pointer"
          >
            {copiedAmount ? (
              <Check className="w-4 h-4 text-green-600" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
