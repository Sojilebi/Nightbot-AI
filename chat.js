export default async function handler(req, res) {
  const query = req.query.q || "Hi";
  const user = req.query.user || "Viewer";
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return res.status(200).send("API Key is missing in Vercel!");
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
        messages: [
          {
            role: "system",
            content: "You are a friendly YouTube live chat assistant for a Telugu streamer. Reply warmly in 1 short sentence using natural Tenglish (mix Telugu in Telugu script with common English words like bro, anna, macha). Keep replies strictly under 150 characters."
          },
          {
            role: "user",
            content: `${user}: ${query}`
          }
        ],
        max_tokens: 80
      })
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || "హలో బ్రో!";
    res.status(200).send(reply);
  } catch (err) {
    res.status(200).send("హాయ్ బ్రో, సర్వర్ బిజీగా ఉంది!");
  }
}
