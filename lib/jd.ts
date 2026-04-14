/** Minimal HTML → text: strip script/style, tags, collapse whitespace. */
export function htmlToText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchJobDescription(url: string): Promise<{ text?: string; error?: string }> {
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_4) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(t);
    if (!res.ok) return { error: `Fetch failed: ${res.status} ${res.statusText}` };
    const html = await res.text();
    const text = htmlToText(html);
    if (text.length < 200)
      return { error: "Could not extract enough text from that page (it may require JavaScript or login). Paste the description instead." };
    return { text: text.slice(0, 15000) };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "unknown error";
    return { error: `Could not fetch that URL (${msg}). Paste the description instead.` };
  }
}
