import "server-only";

export interface NotifyPayload { type: "quotation" | "enquiry"; title: string; lines: string[]; data: Record<string, unknown> }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Best-effort owner notification via Resend email and/or a webhook (e.g. n8n). Never throws. */
export async function notifyOwner(p: NotifyPayload): Promise<void> {
  const jobs: Promise<unknown>[] = [];
  const { RESEND_API_KEY, NOTIFY_EMAIL_TO, NOTIFY_EMAIL_FROM, NOTIFY_WEBHOOK_URL, NOTIFY_WEBHOOK_SECRET } = process.env;
  const to = NOTIFY_EMAIL_TO || process.env.OWNER_EMAIL;
  if (RESEND_API_KEY && to) {
    jobs.push(fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: NOTIFY_EMAIL_FROM || "Portfolio <onboarding@resend.dev>", to: [to], subject: p.title,
        html: `<h2>${esc(p.title)}</h2>` + p.lines.map((l) => `<p>${esc(l)}</p>`).join(""),
        text: p.title + "\n\n" + p.lines.join("\n"),
      }),
    }));
  }
  if (NOTIFY_WEBHOOK_URL) {
    jobs.push(fetch(NOTIFY_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(NOTIFY_WEBHOOK_SECRET ? { "X-Webhook-Secret": NOTIFY_WEBHOOK_SECRET } : {}) },
      body: JSON.stringify({ type: p.type, title: p.title, summary: p.lines, data: p.data }),
    }));
  }
  await Promise.allSettled(jobs);
}
