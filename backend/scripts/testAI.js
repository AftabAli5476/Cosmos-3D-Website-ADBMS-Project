require("dotenv").config();

const Groq = require("groq-sdk");

async function testAI() {
  try {
    const groq = new Groq({
      apiKey: process.env.GROQ_API_KEY
    });

    const response = await groq.chat.completions.create({
      model: process.env.GROQ_MODEL,
      messages: [
        {
          role: "user",
          content: "What is a black hole? Explain in two lines."
        }
      ]
    });

    console.log("AI Connection Successful!");
    console.log(response.choices[0].message.content);

  } catch (error) {
    console.log("AI Connection Failed");
    console.log("Status:", error.status);
    console.log("Error code:", error.code || error.name);
  }
}

testAI();