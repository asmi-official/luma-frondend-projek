/** Opens a WhatsApp chat with this Indonesian mobile number and the message ready to send; null when it is not one */
export function whatsappUrl(phone: string | null | undefined, message: string): string | null {
  const number = (phone ?? '').replace(/\D/g, '').replace(/^0/, '62')
  return /^628\d{7,11}$/.test(number) ? `https://wa.me/${number}?text=${encodeURIComponent(message)}` : null
}
