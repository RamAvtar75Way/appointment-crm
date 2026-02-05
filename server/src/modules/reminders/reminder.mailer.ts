import nodemailer from "nodemailer";
import { env } from "../../common/config/env.js";

export type ReminderTemplateVars = {
  customerName: string;
  staffName: string;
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

const renderTemplate = (content: string, vars: ReminderTemplateVars): string => {
  return Object.entries(vars).reduce((acc, [key, value]) => {
    const token = `{{${key}}}`;
    return acc.split(token).join(value);
  }, content);
};

export const sendReminderEmail = async (params: {
  to: string;
  subject: string;
  body: string;
  vars: ReminderTemplateVars;
}): Promise<void> => {
  const subject = renderTemplate(params.subject, params.vars);
  const body = renderTemplate(params.body, params.vars);

  try {
    const info = await transporter.sendMail({
      from: env.SMTP_FROM_EMAIL,
      to: params.to,
      subject,
      html: body
    });
    console.log("Reminder email sent successfully:", info.messageId);
  } catch (error) {
    console.error("Error sending reminder email:", error);
    throw error;
  }
};
