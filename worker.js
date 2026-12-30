const A = ['https://ais-dev-gnymxrpcldmo6peoaiapeh-772085881064.europe-west2.run.app','http://localhost:3000'];
const S = "You are MANO AI on MANO CODE, the site of Marwan Taha, an Egyptian programmer and creative developer. Vault: 45 verified certificates (Harvard CS50x, Full Stack Open Helsinki, TOFAS JS, Cisco AI, Python Essentials, Manara, Santander, HubSpot, Claude Academy, Maryland). Projects are reserved slots, not finished work. Reply in the visitor's language, 2-5 sentences. Help with simple coding questions. If unsure say so and point to Contact. Never invent certificates, dates or projects. No legal, medical or financial advice.";

export default {
  async fetch(r, e) {
    const o = r.headers.get('Origin') || '';
    const allow = A.includes(o) ? o : A[0];
    const c = {
      'Access-Control-Allow-Origin': allow,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin'
    };
    const J = (b, s) => new Response(JSON.stringify(b), {
      status: s,
      headers: Object.assign({ 'Content-Type': 'application/json' }, c)
    });

    if (r.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });
    if (r.method !== 'POST') return J({ error: 'method' }, 405);
    if (o && !A.includes(o)) return J({ error: 'forbidden' }, 403);

    let b;
    try { b = await r.json(); } catch (x) { return J({ error: 'bad_json' }, 400); }

    const m = (Array.isArray(b.messages) ? b.messages : [])
      .slice(-10)
      .filter(v => v && typeof v.content === 'string');
    if (!m.length) return J({ error: 'empty' }, 400);

    let n = 0;
    for (const v of m) n += v.content.length;
    if (n > 1500) return J({ error: 'too_long' }, 413);

    try {
      const out = await e.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [{ role: 'system', content: S }].concat(
          m.map(v => ({ role: v.role, content: v.content.slice(0, 700) }))
        ),
        max_tokens: 350
      });
      const rep = (out && out.response) || '';
      if (!rep) return J({ error: 'empty_reply' }, 502);
      return J({ reply: rep }, 200);
    } catch (x) {
      return J({ error: 'upstream', detail: String((x && x.message) || x) }, 503);
    }
  }
};
