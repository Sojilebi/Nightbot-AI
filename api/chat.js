export default async function handler(req, res) {
  const query = req.query.q || '';
  const user = req.query.user || 'Bro';
  const apiKey = process.env.GROQ_API_KEY;

  // 1. API Key చెకింగ్
  if (!apiKey) {
    return res.status(200).send('Error: Vercel లో GROQ_API_KEY యాడ్ చేయలేదు!');
  }

  // 2. యూజర్ ప్రశ్న చెకింగ్
  if (!query.trim()) {
    return res.status(200).send('దయచేసి ఏదైనా ప్రశ్న అడగండి!');
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are a lively, friendly YouTube live stream chat assistant for a Telugu gamer/streamer. Reply directly to the viewer in natural Telugu (using casual words like bro, anna). Keep the reply strictly under 100 characters so it fits YouTube chat.'
          },
          {
            role: 'user',
            content: `${user} asks: ${query}`
          }
        ],
        max_tokens: 60,
        temperature: 0.7
      })
    });

    const data = await response.json();

    // Groq నుండి ఎర్రర్ వస్తే నేరుగా స్క్రీన్ పై చూపిస్తుంది
    if (data.error) {
      return res.status(200).send(`Groq Error: ${data.error.message}`);
    }

    if (data.choices && data.choices[0]?.message?.content) {
      const reply = data.choices[0].message.content.trim();
      return res.status(200).send(reply);
    }

    return res.status(200).send('AI నుండి సమాధానం రాలేదు, మళ్ళీ ప్రయత్నించండి.');

  } catch (error) {
    return res.status(200).send(`Server Error: ${error.message}`);
  }
}
