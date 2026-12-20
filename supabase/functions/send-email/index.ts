// Science 1971 — sends the teacher sign-up / approval emails through Resend.
// Called by database triggers on public.staff (see migration "teacher_emails").
// Safe to call publicly: it only acts on what the database says, and each email
// is "claimed" in the database first, so it can never be sent twice.

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const SB_URL = Deno.env.get("SUPABASE_URL") ?? "";
const SB_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const FROM = "Science 1971 <no-reply@science1971.com>";
const ADMIN_EMAIL = "moayed.alkhliefat88@gmail.com";
const SITE = "https://science1971.com";

type Staff = {
  id: string; username: string; display_name: string; email: string | null;
  school: string | null; subjects: string[] | null; approved: boolean; created_at: string; role: string; new_school?: boolean;
};

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

// Set a "sent" flag only if it is still false; returns the row if we won the claim.
async function claim(id: string, flag: string, extra: string): Promise<Staff | null> {
  const url = `${SB_URL}/rest/v1/staff?id=eq.${encodeURIComponent(id)}&role=eq.teacher&${flag}=is.false${extra}`;
  const r = await fetch(url, {
    method: "PATCH",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify({ [flag]: true }),
  });
  if (!r.ok) throw new Error(`claim failed ${r.status}: ${await r.text()}`);
  const rows = await r.json();
  return rows[0] ?? null;
}

async function unclaim(id: string, flag: string) {
  await fetch(`${SB_URL}/rest/v1/staff?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ [flag]: false }),
  });
}

function page(inner: string) {
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0f172a;max-width:560px">${inner}
<p style="margin-top:24px">Best wishes,<br>Mr. Moayed Alkhliefat<br>Science 1971</p></div>`;
}

async function send(to: string, subject: string, html: string, replyTo: string) {
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, reply_to: replyTo }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
}

function adminMail(t: Staff) {
  const when = new Date(t.created_at).toLocaleString("en-GB", { timeZone: "Asia/Dubai", dateStyle: "medium", timeStyle: "short" });
  const rows = [
    ["Name", t.display_name], ["Username", t.username], ["Email", t.email ?? "—"],
    ["School", t.new_school ? `${t.school ?? ""} 🆕 (new school — typed by the teacher)` : (t.school ?? "—")], ["Subjects", (t.subjects ?? []).join(", ") || "—"], ["Signed up", `${when} (UAE time)`],
  ].map(([k, v]) => `<tr><td style="padding:4px 14px 4px 0;color:#475569">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join("");
  return page(`<p>Hello Mr. Moayed,</p>
<p>A new teacher has signed up for Science 1971 and is waiting for your approval:</p>
<table style="border-collapse:collapse">${rows}</table>
${t.new_school ? `<p style="background:#fef3c7;padding:10px 12px;border-radius:8px"><b>New school: ${esc(t.school)}</b><br>This school is not in your list yet. It will be added automatically when you approve this teacher. To fix the spelling first, add the correct name in the Schools tab and change the teacher's school.</p>` : ""}
<p>To approve this teacher, open the <a href="${SITE}/admin.html">Admin page</a>.</p>`);
}

function thanksMail(t: Staff) {
  return page(`<p>Hi ${esc(t.display_name)},</p>
<p>Thank you for signing up for Science 1971! We have received your request for a teacher account.</p>
<p>Your account is now waiting for approval. We will email you as soon as it has been approved — this usually takes less than a day.</p>`);
}

function welcomeMail(t: Staff) {
  return page(`<p>Hi ${esc(t.display_name)},</p>
<p>Welcome to the world of science simulations! Thank you for signing up for Science 1971.</p>
<p>Good news: your teacher account has been approved. You can now log in at <a href="${SITE}">science1971.com</a>, add your students, and choose which labs each class can do.</p>
<p>Username: <b>${esc(t.username)}</b> · School: <b>${esc(t.school ?? "")}</b></p>`);
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  let body: { id?: string; event?: string };
  try { body = await req.json(); } catch { return new Response("bad json", { status: 400 }); }
  const id = String(body.id ?? ""), event = String(body.event ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("bad id", { status: 400 });

  try {
    if (event === "signup") {
      const t = await claim(id, "signup_mail_sent", "");
      if (!t) return Response.json({ ok: true, skipped: true });
      try {
        await send(ADMIN_EMAIL, `New teacher sign-up: ${t.display_name}`, adminMail(t), t.email ?? ADMIN_EMAIL);
        if (t.email) await send(t.email, "Thank you for signing up for Science 1971", thanksMail(t), ADMIN_EMAIL);
      } catch (e) { await unclaim(id, "signup_mail_sent"); throw e; }
      return Response.json({ ok: true, sent: "signup" });
    }
    if (event === "approved") {
      const t = await claim(id, "welcome_mail_sent", "&approved=is.true&email=not.is.null");
      if (!t) return Response.json({ ok: true, skipped: true });
      try {
        await send(t.email!, "Welcome to Science 1971 — your account is approved", welcomeMail(t), ADMIN_EMAIL);
      } catch (e) { await unclaim(id, "welcome_mail_sent"); throw e; }
      return Response.json({ ok: true, sent: "approved" });
    }
    return new Response("unknown event", { status: 400 });
  } catch (e) {
    console.error(String(e));
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
});
