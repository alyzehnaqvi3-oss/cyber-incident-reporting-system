import nodemailer from "nodemailer";

const smtpReady = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

export async function sendStatusEmail(to, trackingId, status, remark = "") {
  if (!smtpReady() || !to) return;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE) === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject: `Update on incident report ${trackingId}: ${status}`,
    text: `Your incident report ${trackingId} is now "${status}".${remark ? `\n\nRemark from the review team: ${remark}` : ""}\n\nSign in to CyberReport to see the full activity timeline.`
  });
}
