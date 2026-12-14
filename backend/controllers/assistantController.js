const Groq = require("groq-sdk");

async function askAssistant(req, res) {
  try {

    const { message } = req.body;

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid question."
      });
    }

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({
        success: false,
        message: "AI Assistant is not configured."
      });
    }

    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
      timeout: 20000,
      maxRetries: 1
    });

    const completion = await groq.chat.completions.create({

      model: process.env.GROQ_MODEL,

      messages: [
        {
          role: "system",
          content: `
            You are COSMOS AI, an educational space assistant.

            Your purpose is to explain astronomy, planets,
            stars, galaxies, black holes and space exploration.

            Use simple, scientifically accurate language.

            Answer in English or Urdu according to the
            user's language.

            Keep responses clear and concise.

            If a question is unrelated to astronomy,
            politely redirect the user to space topics.

            Never invent scientific facts.
            Acknowledge uncertainty when necessary.
            Keep explanations suitable for students.
          `
        },
        {
          role: "user",
          content: message.trim()
        }
      ],

      temperature: 0.5,
      max_completion_tokens: 800

    });

    const reply = completion.choices[0]?.message?.content;

    if (!reply) {
      throw new Error("Empty AI response");
    }

    res.json({
      success: true,
      reply
    });

  } catch (error) {

    console.error(
      "AI Assistant Error:",
      error.status || error.name
    );

    res.status(error.status === 429 ? 429 : 502).json({
      success: false,
      message: "AI Assistant is temporarily unavailable."
    });

  }
}

module.exports = { askAssistant };