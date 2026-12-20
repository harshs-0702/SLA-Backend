const express = require("express");
const nodemailer = require("nodemailer");
const router = express.Router();
const { FieldValue } = require("firebase-admin/firestore");
const db = require("../firebase");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendInquiryNotification({ id, name, email, phone, message }) {
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.trim();
  const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL?.trim();

  if (!gmailUser || !gmailPass || !receiverEmail) {
    console.warn("[Contact Email] Skipped: missing email configuration", {
      inquiryId: id,
    });
    return { sent: false, status: "skipped" };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const safeId = escapeHtml(id);
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone);
    const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");

    const info = await transporter.sendMail({
      from: `"SLA Moorti Art" <${gmailUser}>`,
      to: receiverEmail,
      replyTo: email,
      subject: "New Contact Inquiry - SLA Moorti Art",
      text: [
        "New Contact Inquiry - SLA Moorti Art",
        "",
        `Inquiry ID: ${id}`,
        `Customer Name: ${name}`,
        `Customer Email: ${email}`,
        `Customer Phone: ${phone}`,
        "",
        "Customer Message:",
        message,
      ].join("\n"),
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222;">
          <h2 style="margin-bottom: 12px;">New Contact Inquiry - SLA Moorti Art</h2>
          <p><strong>Inquiry ID:</strong> ${safeId}</p>
          <p><strong>Customer Name:</strong> ${safeName}</p>
          <p><strong>Customer Email:</strong> ${safeEmail}</p>
          <p><strong>Customer Phone:</strong> ${safePhone}</p>
          <p><strong>Customer Message:</strong></p>
          <div style="padding: 12px; background: #f7f7f7; border-left: 3px solid #b8952e;">
            ${safeMessage}
          </div>
        </div>
      `,
    });

    console.log("[Contact Email] Notification sent", {
      inquiryId: id,
      messageId: info.messageId,
    });

    return { sent: true, status: "sent" };
  } catch (emailErr) {
    console.error("[Contact Email] Delivery failed", {
      inquiryId: id,
      error: emailErr.message,
    });
    return { sent: false, status: "failed" };
  }
}

router.post("/", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({
        success: false,
        message: "Request body is required",
      });
    }

    const { name, email, phone, message } = req.body;

    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim() : "";
    const cleanPhone =
      typeof phone === "string"
        ? phone.trim()
        : typeof phone === "number"
          ? String(phone).trim()
          : "";
    const cleanMessage = typeof message === "string" ? message.trim() : "";

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanMessage) {
      return res.status(400).json({
        success: false,
        message: "All fields (name, email, phone, message) are required",
      });
    }

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address",
      });
    }

    const docRef = await db.collection("contacts").add({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      message: cleanMessage,
      createdAt: FieldValue.serverTimestamp(),
    });

    const emailNotification = await sendInquiryNotification({
      id: docRef.id,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      message: cleanMessage,
    });

    return res.status(200).json({
      success: true,
      message: "Inquiry submitted successfully",
      id: docRef.id,
      emailNotification,
    });
  } catch (err) {
    console.error("Contact submission error:", err.message);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

module.exports = router;
