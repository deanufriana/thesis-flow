import nodemailer from 'nodemailer'

export interface EmailPayload {
  to: string
  subject: string
  text: string
  html?: string
}

export async function sendEmail(payload: EmailPayload): Promise<boolean> {
  const config = useRuntimeConfig()

  if (!config.smtpHost) {
    console.log('\n[ThesisFlow Email Preview — SMTP not configured]')
    console.log(`To     : ${payload.to}`)
    console.log(`Subject: ${payload.subject}`)
    console.log(`Body   :\n${payload.text}`)
    console.log('------------------------------------------------\n')
    return true
  }

  const transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpPort === 465,
    auth: config.smtpUser
      ? { user: config.smtpUser, pass: config.smtpPass }
      : undefined,
  })

  await transporter.sendMail({
    from: config.smtpFrom,
    to: payload.to,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  })
  return true
}
