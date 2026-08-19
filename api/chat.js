export default async function handler(req, res) {
  const query = req.query.q || '';
  const user = req.query.user || 'Bro';
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return res.status(200).send('API Key Missing in Vercel!');
  }

  if (!query) {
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
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: 'You are a friendly YouTube live chat assistant for a Telugu streamer. Reply in Telugu (or simple mix of Telugu & English words like bro, anna). Keep replies strictly under 150 characters.'
          },
          {
            role: 'user',
            content: `${user} asked: ${query}`
          }
        ],
        max_tokens: 100
      })
    });

    const data = await response.json();

    if (data.choices && data.choices[0] && data.choices[0].message) {
      return res.status(200).send(data.choices[0].message.content.trim());
    } else {
      return res.status(200).send(data.error?.message || 'Error fetching response');
    }
  } catch (error) {
    return res.status(200).send(`Error: ${error.message}`);
  }
}
