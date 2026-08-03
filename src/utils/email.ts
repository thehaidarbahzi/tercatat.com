import nodemailer from "nodemailer";
import { config } from "../config/index.js";

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!config.email.smtpHost) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.email.smtpHost,
      port: config.email.smtpPort,
      secure: config.email.smtpSecure,
      auth: config.email.smtpUser
        ? {
            user: config.email.smtpUser,
            pass: config.email.smtpPass,
          }
        : undefined,
    });
  }

  return transporter;
}

export async function sendMagicLinkEmail(
  email: string,
  magicLink: string
): Promise<boolean> {
  const transporter = getTransporter();

  if (!transporter) {
    return false;
  }

  try {
    await transporter.sendMail({
      from: config.email.from,
      to: email,
      subject: "Tercatat — Your Magic Login Link",
      html: `
        <p>Hello!</p>
        <p>Click the link below to sign in to Tercatat:</p>
        <p><a href="${magicLink}">Sign in with magic link</a></p>
        <p>This link expires in ${Math.floor(config.magicToken.expirySeconds / 60)} minutes.</p>
        <p>If you didn't request this, you can safely ignore this email.</p>
      `,
    });
    return true;
  } catch (err) {
    console.error("Failed to send magic link email:", err);
    return false;
  }
}
