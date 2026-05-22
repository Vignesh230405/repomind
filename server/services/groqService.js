const Groq = require('groq-sdk');

// Groq free tier — llama-3.3-70b is excellent at code understanding
// Free: 14,400 requests/day, 6000 tokens/minute
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Stream a chat completion from Groq
// onToken callback lets us push each token to the client via Socket.IO in real time
const chatCompletion = async (systemPrompt, userMessage, onToken) => {
  const stream = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user',   content: userMessage   },
    ],
    max_tokens: 1024,
    temperature: 0.2,  // low temperature = more precise, less creative
    stream: true,
  });

  let fullResponse = '';

  // Iterate over the stream — each chunk is one or more tokens
  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content || '';
    if (token) {
      fullResponse += token;
      if (onToken) onToken(token); // push to Socket.IO client
    }
  }

  return fullResponse;
};

module.exports = { chatCompletion };