const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/assist') {
      if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
      if (!env.OPENAI_API_KEY) return json({ error: 'Server setup မပြီးသေးပါ။ API key မရှိသေးပါ။' }, 503);
      let body;
      try {
        const raw = await request.text();
        if (raw.length > 12000) return json({ error: 'စာသားအရမ်းရှည်နေပါတယ်။ အတိုချုံးပြီး ပြန်စမ်းပါ။' }, 413);
        body = JSON.parse(raw);
      } catch { return json({ error: 'Request format မမှန်ပါ။' }, 400); }
      const mode = ['translate', 'reply', 'smart'].includes(body.mode) ? body.mode : 'translate';
      const source = typeof body.source === 'string' ? body.source.trim() : '';
      const context = typeof body.context === 'string' ? body.context.slice(0, 3000) : '';
      if (!source) return json({ error: 'စာသားထည့်ပေးပါ။' }, 400);
      if (source.length > 5000) return json({ error: 'စာသားကို ၅,၀၀၀ characters အောက်ထားပေးပါ။' }, 413);

      const task = mode === 'reply'
        ? 'Translate the Burmese message into natural, polite, professional English suitable for Apple Support Live Chat. Return the best reply and one alternative.'
        : mode === 'smart'
        ? 'Analyze the Apple Support message, explain it in Burmese, then draft a polite, context-aware English reply. Do not invent facts or promise outcomes.'
        : 'Translate the Apple Support message into clear Burmese. Also suggest a concise, polite English reply appropriate to the message. Do not invent facts.';
      const prompt = `${task}\n\nUser message:\n${source}\n\nAdditional context:\n${context}\n\nReturn ONLY valid JSON with keys primary and secondary. primary should be the main Burmese explanation (or English reply in reply mode); secondary should be the suggested English reply (or alternative English reply in reply mode). Never ask for passwords, verification codes, or full payment card details. Do not claim to be Apple or guarantee account balance removal.`;
      try {
        const upstream = await fetch('https://api.openai.com/v1/responses', {
          method: 'POST',
          headers: { 'authorization': `Bearer ${env.OPENAI_API_KEY}`, 'content-type': 'application/json' },
          body: JSON.stringify({ model: env.OPENAI_MODEL || 'gpt-6.2-astra', input: prompt })
        });
        const data = await upstream.json();
        if (!upstream.ok) return json({ error: data.error?.message || 'AI request failed. API model or billing ကို စစ်ဆေးပါ။' }, upstream.status === 429 ? 429 : 502);
        const output = (data.output || []).flatMap(item => item.content || []).filter(item => item.type === 'output_text').map(item => item.text).join('\n');
        const cleaned = output.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        const result = JSON.parse(cleaned);
        return json({ primary: String(result.primary || ''), secondary: String(result.secondary || '') });
      } catch (error) {
        return json({ error: 'AI တုံ့ပြန်မှုကို ဖတ်မရပါ။ API model name / API billing ကို စစ်ဆေးပါ။' }, 502);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
