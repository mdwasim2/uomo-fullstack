const nodemailer = require("nodemailer");

const isMailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.MAIL_FROM);

const sendMail = async ({ to, subject, text, html }) => {
  const port = Number(process.env.SMTP_PORT) || 587;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to,
    subject,
    text,
    html,
  });
};

module.exports = { isMailConfigured, sendMail };
