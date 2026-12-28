import { NextResponse } from "next/server";
import { getDb, isMongoConfigured } from "@/lib/mongodb";

const TO_EMAIL = "devamathedivine@gmail.com";

export async function POST(req: Request) {
  let body: {
    name?: unknown;
    email?: unknown;
    phone?: unknown;
    topic?: unknown;
    orderRef?: unknown;
    replyMode?: unknown;
    message?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim().slice(0, 100) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 160) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : "";
  const topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 60) : "General";
  const orderRef = typeof body.orderRef === "string" ? body.orderRef.trim().slice(0, 60) : "";
  const replyMode = typeof body.replyMode === "string" ? body.replyMode.trim().slice(0, 30) : "Email";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 3000) : "";

  if (!name || !email || message.length < 5) {
    return NextResponse.json(
      { error: "Please fill in your name, email, and a short message." },
      { status: 400 }
    );
  }

  const subject = `[Devama Contact] ${topic || "General"} — ${name}${
    orderRef ? ` (${orderRef})` : ""
  }`;
  const textBody = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone: ${phone}` : null,
    `Topic: ${topic || "General"}`,
    orderRef ? `Order Ref: ${orderRef}` : null,
    `Preferred Reply: ${replyMode}`,
    "",
    "Message:",
    message,
  ]
    .filter(Boolean)
    .join("\n");

  // Save a copy in MongoDB if configured
  let savedToDb = false;
  if (isMongoConfigured()) {
    try {
      const db = await getDb();
      await db.collection("contact_messages").insertOne({
        to: TO_EMAIL,
        name,
        email,
        phone: phone || undefined,
        topic: topic || "General",
        orderRef: orderRef || undefined,
        replyMode,
        message,
        createdAt: new Date(),
      });
      savedToDb = true;
    } catch {
      // continue to email attempt
    }
  }

  // Send real email via Resend REST API if RESEND_API_KEY is configured
  const resendKey = (process.env.RESEND_API_KEY ?? "").trim();
  if (resendKey) {
    const fromEmail =
      (process.env.CONTACT_FROM_EMAIL ?? "Devama Support <onboarding@resend.dev>").trim();
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [TO_EMAIL],
          reply_to: email,
          subject,
          text: textBody,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        return NextResponse.json(
          {
            error:
              (errData as { message?: string })?.message ||
              "Could not send email right now.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: "email",
        to: TO_EMAIL,
        savedToDb,
      });
    } catch {
      return NextResponse.json(
        { error: "Email service unreachable. Please try again." },
        { status: 502 }
      );
    }
  }

  // Graceful fallback: return mailto URI so the user can send directly via their email app
  const mailtoUrl = `mailto:${TO_EMAIL}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(textBody)}`;

  return NextResponse.json({
    ok: true,
    mode: savedToDb ? "db" : "mailto",
    to: TO_EMAIL,
    mailtoUrl,
    savedToDb,
  });
}
