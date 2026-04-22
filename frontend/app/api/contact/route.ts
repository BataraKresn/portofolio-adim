import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/contact-schema";

export async function POST(request: Request) {
  try {
    const payload = await request.json();

    if (payload?.website) {
      return NextResponse.json({ message: "Spam terdeteksi." }, { status: 400 });
    }

    const parsed = contactSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: "Input tidak valid",
          errors: parsed.error.flatten()
        },
        { status: 422 }
      );
    }

    const submittedAt = new Date().toISOString();
    console.log("[CONTACT_FORM]", {
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
      submittedAt
    });

    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = Number(process.env.SMTP_PORT || 587);
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    const smtpSecure = String(process.env.SMTP_SECURE || "false") === "true";
    const smtpTlsServername = process.env.SMTP_TLS_SERVERNAME;
    const contactTo = process.env.CONTACT_TO_EMAIL || smtpUser;

    if (smtpHost && smtpUser && smtpPass && contactTo) {
      const nodemailer = await import("nodemailer");
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        tls: smtpTlsServername
          ? {
              servername: smtpTlsServername
            }
          : undefined,
        auth: {
          user: smtpUser,
          pass: smtpPass
        }
      });

      await transporter.sendMail({
        from: smtpUser,
        sender: smtpUser,
        envelope: {
          from: smtpUser,
          to: [contactTo]
        },
        to: contactTo,
        replyTo: `${parsed.data.name} <${parsed.data.email}>`,
        subject: `[Portfolio Contact] Pesan dari ${parsed.data.name}`,
        text: [
          `Nama: ${parsed.data.name}`,
          `Email: ${parsed.data.email}`,
          `Waktu: ${submittedAt}`,
          "",
          "Pesan:",
          parsed.data.message
        ].join("\n"),
        html: `
          <h2>Pesan baru dari form portfolio</h2>
          <p><strong>Nama:</strong> ${parsed.data.name}</p>
          <p><strong>Email:</strong> ${parsed.data.email}</p>
          <p><strong>Waktu:</strong> ${submittedAt}</p>
          <p><strong>Pesan:</strong></p>
          <p>${parsed.data.message.replace(/\n/g, "<br/>")}</p>
        `
      });
    } else {
      console.warn("[CONTACT_FORM] SMTP belum dikonfigurasi. Pesan hanya tercatat di log server.");
    }

    return NextResponse.json({ message: "Pesan berhasil diterima." });
  } catch (error) {
    console.error("[CONTACT_FORM_ERROR]", error);
    return NextResponse.json({ message: "Gagal memproses request." }, { status: 500 });
  }
}
