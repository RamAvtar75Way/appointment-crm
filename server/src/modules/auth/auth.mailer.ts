import nodemailer from "nodemailer";
import { env } from "../../common/config/env.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465, // true for 465, false for other ports
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS
  }
});

export const sendOtpEmail = async (params: { to: string; code: string }): Promise<void> => {
  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM_EMAIL,
      to: params.to,
      subject: "Your verification code",
      html: `<p>Your verification code is <strong>${params.code}</strong>. It expires in 10 minutes.</p>`
    });

    console.log("Email sent successfully:", info.messageId);
  } catch (error) {
    console.error("Error sending OTP email:", error);
    throw error;
  }
};

