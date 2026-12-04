/** Gmail web compose link: opens Gmail (not the OS default mail app). */
export function gmailCompose(to: string, subject = "", body = "") {
  const p = new URLSearchParams({ view: "cm", fs: "1", to });
  if (subject) p.set("su", subject);
  if (body) p.set("body", body);
  return `https://mail.google.com/mail/?${p.toString()}`;
}
