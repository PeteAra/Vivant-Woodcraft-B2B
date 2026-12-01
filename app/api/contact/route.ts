import { NextResponse } from "next/server";
import { z } from "zod";
import { projectTypes } from "@/data/site";

const projectTypeValues = projectTypes.map((type) => type.value) as [
  (typeof projectTypes)[number]["value"],
  ...(typeof projectTypes)[number]["value"][],
];

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(160),
  role: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().min(7).max(40),
  email: z.string().trim().email().max(160),
  projectType: z.enum(projectTypeValues),
  message: z.string().trim().min(10).max(4000),
  companyWebsite: z.string().max(0).optional().or(z.literal("")),
});

type ContactPayload = z.infer<typeof contactSchema>;

/**
 * Sends a builder inquiry to Rodney's inbox.
 * Delivery uses Resend. The address stays off the public page.
 */
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the form and try again." },
      { status: 400 },
    );
  }

  if (parsed.data.companyWebsite) {
    return NextResponse.json({ ok: true });
  }

  const sent = await sendProjectNote(parsed.data);
  if (!sent.ok) {
    console.error("[contact] delivery failed", sent.reason);
    return NextResponse.json(
      { error: "The note could not be sent. Call Rodney instead." },
      { status: 502 },
    );
  }

  console.info("[contact]", {
    company: parsed.data.company,
    projectType: parsed.data.projectType,
    messageLength: parsed.data.message.length,
    at: new Date().toISOString(),
    delivered: true,
  });

  return NextResponse.json({ ok: true });
}

async function sendProjectNote(
  note: ContactPayload,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  const from = process.env.CONTACT_FROM;
  if (!apiKey || !to || !from) {
    return { ok: false, reason: "missing-mail-config" };
  }

  const projectLabel =
    projectTypes.find((type) => type.value === note.projectType)?.label ??
    note.projectType;
  const subject = `Project note from ${oneLine(note.name)}, ${oneLine(note.company)}`;
  const text = [
    `Name: ${note.name}`,
    `Company: ${note.company}`,
    note.role ? `Role: ${note.role}` : null,
    `Phone: ${note.phone}`,
    `Email: ${note.email}`,
    `Project type: ${projectLabel}`,
    "",
    note.message,
  ]
    .filter((line) => line !== null)
    .join("\n");

  let response: Response;
  try {
    response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: note.email,
        subject,
        text,
      }),
    });
  } catch {
    return { ok: false, reason: "network" };
  }

  if (!response.ok) {
    return { ok: false, reason: `resend-${response.status}` };
  }
  return { ok: true };
}

function oneLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").slice(0, 160);
}
