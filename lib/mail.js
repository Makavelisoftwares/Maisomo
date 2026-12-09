import nodemailer from "nodemailer";
import { after } from "next/server";
import { siteConfig } from "@/config/site";
import { Prisma } from "./db";

const appUrl = (path = "") => `${process.env.NEXTAUTH_URL ?? "http://localhost:3000"}${path}`;

let transport;
const getTransport = () => {
  if (!process.env.SMTP_HOST) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined,
  });
  return transport;
};

// Never throws: a mail problem must not undo the action that caused it
export const deliver = async ({ to, type, subject, text }) => {
  let status = "SKIPPED";
  let error = null;
  try {
    const mailer = getTransport();
    if (mailer) {
      await mailer.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject,
        text: `${text}\n\n${siteConfig.organisation}\n${appUrl()}`,
      });
      status = "SENT";
    } else {
      // Without SMTP settings the message is printed, so local testing still works
      console.log(`[mail not configured] to=${to} subject=${subject}\n${text}`);
    }
  } catch (reason) {
    status = "FAILED";
    error = String(reason?.message ?? reason).slice(0, 1000);
    console.error("Email failed", error);
  }
  await Prisma.emailLog.create({ data: { to, type, subject, status, error } }).catch(console.error);
};

// Sends after the response, so users are not kept waiting for the mail server
const send = (messages) =>
  after(async () => {
    for (const message of messages) if (message.to) await deliver(message);
  });

export const mail = {
  welcome: (user) =>
    send([{
      to: user.email,
      type: "registration",
      subject: `Welcome to ${siteConfig.name}`,
      text: `Hello ${user.name ?? ""},\n\nYour account is ready. Browse the courses at ${appUrl("/dashboard/catalog")}`,
    }]),
  accountCreated: (user, link) =>
    send([{
      to: user.email,
      type: "registration",
      subject: `Your ${siteConfig.name} account`,
      text: `Hello ${user.name ?? ""},\n\nAn administrator created an account for you. Set your password here (valid for 3 days):\n${link}`,
    }]),
  passwordReset: (user, link) =>
    send([{
      to: user.email,
      type: "password-reset",
      subject: "Reset your password",
      text: `Use this link within one hour to set a new password:\n${link}\n\nIf you did not ask for this, ignore this email.`,
    }]),
  enrolled: (user, course) =>
    send([{
      to: user.email,
      type: "enrolment",
      subject: `You are enrolled in ${course.title}`,
      text: `Hello ${user.name ?? ""},\n\nYou can start "${course.title}" at ${appUrl(`/dashboard/courses/${course.id}`)}`,
    }]),
  completed: (user, course, certificate) =>
    send([{
      to: user.email,
      type: "completion",
      subject: `You completed ${course.title}`,
      text: `Congratulations ${user.name ?? ""},\n\nYou completed "${course.title}".${
        certificate ? `\nDownload your certificate at ${appUrl("/dashboard/certificates")}` : ""
      }`,
    }]),
  halfway: (user, course) =>
    send([{
      to: user.email,
      type: "progress",
      subject: `You are halfway through ${course.title}`,
      text: `Keep going, ${user.name ?? ""}. Continue at ${appUrl(`/dashboard/courses/${course.id}`)}`,
    }]),
  announcement: (users, announcement) =>
    send(users.map((user) => ({
      to: user.email,
      type: "announcement",
      subject: announcement.title,
      text: announcement.body,
    }))),
};

export { appUrl };
