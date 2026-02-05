import nodemailer from "nodemailer";
import { env } from "../../common/config/env.js";

export type FollowupEmailVars = {
  customerName: string;
  staffName: string;
  appointmentType: string;
  appointmentDate: string;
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

export const sendFollowupEmail = async (params: {
  to: string;
  vars: FollowupEmailVars;
}): Promise<void> => {
  const subject = `How was your ${params.vars.appointmentType}?`;
  const html = `
    <div>
      <h2>We'd love your feedback</h2>
      <p>Hi ${params.vars.customerName},</p>
      <p>Thanks for meeting with ${params.vars.staffName} on ${params.vars.appointmentDate}.</p>
      <p>We'd love to hear how it went.</p>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM_EMAIL,
      to: params.to,
      subject,
      html
    });
    console.log("Followup email sent successfully:", info.messageId);
  } catch (error) {
    console.error("Error sending followup email:", error);
    throw error;
  }
};

