import { whatsappUrl } from './whatsapp'

/** Temporary number of the Luma team that builds custom apps for customers, in international format */
const CONSULTATION_WHATSAPP = '6285730839962'

/** Opens a WhatsApp chat whose first message already says who is asking and from which business */
export const consultationUrl = (fullName?: string, businessName?: string): string => {
  const sender = [fullName, businessName].filter(Boolean).join(' dari ')
  const message = `Halo Luma${sender ? `, saya ${sender}` : ''}. Saya ingin konsultasi pembuatan aplikasi yang terhubung ke Luma.`
  return whatsappUrl(CONSULTATION_WHATSAPP, message)!
}
