import nodemailer from 'nodemailer'

const sendEmail = async ({ to, subject, text, html }) => {
  if (!process.env.BREVO_USER || !process.env.BREVO_KEY) {
    
    return
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp-relay.brevo.com',
    port: 587,
    secure: false,
    auth: { user: process.env.BREVO_USER, pass: process.env.BREVO_KEY },
  })

  await transporter.sendMail({
    from: `"Karka" <${process.env.MAIL_FROM}>`,
    to,
    subject,
    text,
    html,
  })
}

export default sendEmail