import nodemailer from "nodemailer";
import { env } from "../../common/config/env.js";

export type WaitlistEmailVars = {
  customerName: string;
  staffName?: string;
  appointmentDate: string;
  appointmentTime: string;
  appointmentType: string;
};

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS
  }
});

export const sendWaitlistNotification = async (params: {
  to: string;
  vars: WaitlistEmailVars;
}): Promise<void> => {
  const subject = `Appointment confirmed: ${params.vars.appointmentType}`;
  const staffLine = params.vars.staffName ? ` with ${params.vars.staffName}` : "";
  const html = `
    <div>
      <h2>Your appointment is confirmed</h2>
      <p>Hi ${params.vars.customerName},</p>
      <p>Your appointment${staffLine} has been scheduled for ${params.vars.appointmentDate} at ${params.vars.appointmentTime}.</p>
      <p>Type: ${params.vars.appointmentType}</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM_EMAIL,
      to: params.to,
      subject,
      html
    });
    console.log("Waitlist verification email sent successfully:", info.messageId);
  } catch (error) {
    console.error("Error sending waitlist verification email:", error);
    throw error;
  }
};

