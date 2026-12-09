import nodemailer from "nodemailer";

export async function sendVerificationEmail(email, name, verificationUrl) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE).toLowerCase() === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: email,
    subject: "Verify your email address",
    text: `Hello ${name},\n\nPlease verify your email address by opening this link:\n${verificationUrl}\n\nThis link expires in 30 minutes.`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;padding:24px;color:#172033">
        <h2>Welcome, ${escapeHtml(name)}!</h2>
        <p>Thanks for registering. Click the button below to verify your email address.</p>
        <p><a href="${verificationUrl}" style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:8px">Verify email</a></p>
        <p>If the button does not work, copy this link into your browser:</p>
        <p>${verificationUrl}</p>
        <small>This link expires in 30 minutes.</small>
      </div>`
  });
}

function escapeHtml(value = "") {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));
}
