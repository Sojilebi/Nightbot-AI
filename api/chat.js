export default async function handler(req, res) {
  // ఎప్పుడూ plain text గా return చేయడానికి (Telugu సరిగ్గా కనపడాలంటే)
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  // బ్రౌజర్ నుండి direct గా (site/OBS browser source నుండి) call చేస్తే CORS బ్లాక్ కాకుండా
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const query = (req.query.q || '').toString().trim();
  const user = (req.query.user || 'Bro').toString().trim();
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    console.error('GROQ_API_KEY missing in Vercel env vars');
    return res.status(200).send('Error: Vercel లో GROQ_API_KEY సెట్ చేయలేదు!');
  }

  if (!query) {
    return res.status(200).send('దయచేసి ఏదైనా ప్రశ్న అడగండి!');
  }

  // spam/cost నుండి రక్షణ కోసం పొడవు పరిమితి
  const trimmedQuery = query.length > 300 ? query.slice(0, 300) : query;

  // Groq నెమ్మది అయినా function వేలాడకుండా టైమ్‌అవుట్
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        // గమనిక: గతంలో gemma2-9b-it, తర్వాత llama-3.1-8b-instant వాడారు -
        // Groq రెండింటినీ deprecate చేసింది. ప్రస్తుత fast/cheap మోడల్ ఇదే.
        // మళ్ళీ ఎప్పుడైనా ఎర్రర్ వస్తే ముందు ఇది చెక్ చేయండి:
        // https://console.groq.com/docs/deprecations
        model: 'openai/gpt-oss-20b',
        messages: [
          {
            role: 'system',
            content: 'You are an engaging YouTube live chat bot for a Telugu gaming/streaming channel. Give lively, natural replies in Telugu (mixed with casual words like bro/anna). Keep your reply strictly under 120 characters. Plain text only — no markdown, no line breaks.'
          },
          {
            role: 'user',
            content: `${user} says: ${trimmedQuery}`
          }
        ],
        max_tokens: 150,
        temperature: 0.7
      }),
      signal: controller.signal
    });

    clearTimeout(timeout);
    const data = await response.json();

    if (!response.ok || data.error) {
      console.error('Groq API error:', data.error || `HTTP ${response.status}`);
      return res.status(200).send('అయ్యో, కొద్దిగా ఇబ్బంది వచ్చింది బ్రో, మళ్ళీ అడుగు!');
    }

    let reply = data.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      return res.status(200).send('ఏమో బ్రో, సమాధానం రాలేదు, మళ్ళీ ట్రై చెయ్యి!');
    }

    // ఒకే లైన్‌లో, 120 అక్షరాలలోపు ఉండేలా
    reply = reply.replace(/\s+/g, ' ');
    if (reply.length > 120) {
      reply = reply.slice(0, 117) + '...';
    }

    return res.status(200).send(reply);

  } catch (error) {
    clearTimeout(timeout);
    console.error('Handler error:', error);
    const msg = error.name === 'AbortError'
      ? 'బ్రో లేట్ అవుతుంది, మళ్ళీ ట్రై చెయ్యి!'
      : 'ఏదో తేడా కొట్టింది బ్రో, మళ్ళీ ట్రై చెయ్యి!';
    return res.status(200).send(msg);
  }
}
