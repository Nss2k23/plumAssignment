// I keep all AI-related logic in this file so the rest of the app does not worry about APIs.
// For the assignment I want this to talk directly to Google AI Studio (Gemini),

// This is the question shape I ask Gemini to return in JSON:
// {
//   "questions": [
//     {
//       "id": 1,
//       "question": "What is ...?",
//       "options": ["A", "B", "C", "D"],
//       "correctIndex": 2,
//       "explanation": "Short explanation of why this option is correct."
//     }
//   ]
// }

// I use this helper just to simulate network delay and to pause between retries.
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// When I ask the model for JSON, I still want to validate it before using it.
async function parseJsonSafely(rawText) {
  try {
    const data = JSON.parse(rawText);
    if (!data || !Array.isArray(data.questions)) {
      throw new Error("JSON does not have expected 'questions' array");
    }
    return data;
  } catch (err) {
    throw new Error("Failed to parse AI JSON: " + err.message);
  }
}

// This function is called from the topic screen.
// It asks the AI model for 5 questions for the selected topic.
export async function generateQuestionsForTopic(topic) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing VITE_GEMINI_API_KEY – Gemini cannot generate questions without it.");
  }

  // I keep this small so I don't get stuck in an infinite loop when the API misbehaves.
  const maxAttempts = 2;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const prompt =
        `You are an expert JSON-only quiz generator. Create exactly 5 multiple choice questions about "${topic}".\n` +
        `Each question must have 4 options and only one correct answer, plus a brief explanation.\n` +
        `Respond ONLY with valid JSON in this exact shape (no extra text):\n` +
        `{\n` +
        `  "questions": [\n` +
        `    {\n` +
        `      "question": "text",\n` +
        `      "option_a": "A",\n` +
        `      "option_b": "B",\n` +
        `      "option_c": "C",\n` +
        `      "option_d": "D",\n` +
        `      "correct_answer": "A",\n` +
        `      "explanation": "reason"\n` +
        `    }\n` +
        `  ]\n` +
        `}`;

      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-pro:generateContent?key=" +
          apiKey,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt
                  }
                ]
              }
            ]
          })
        }
      );

      if (!response.ok) {
        throw new Error("Gemini returned status " + response.status);
      }

      const result = await response.json();
      const raw =
        result &&
        Array.isArray(result.candidates) &&
        result.candidates[0] &&
        result.candidates[0].content &&
        Array.isArray(result.candidates[0].content.parts) &&
        result.candidates[0].content.parts[0] &&
        result.candidates[0].content.parts[0].text
          ? result.candidates[0].content.parts[0].text
          : "";

      if (!raw) {
        throw new Error("Empty or missing response from Gemini");
      }

      // I mirror the working reference code: search for the JSON block in the text.
      const start = raw.indexOf("{");
      const end = raw.lastIndexOf("}");
      if (start === -1 || end === -1) {
        throw new Error("JSON block not found in model output");
      }

      const jsonString = raw.slice(start, end + 1);
      let mcqData;
      try {
        mcqData = JSON.parse(jsonString.trim());
      } catch (err) {
        console.error("JSON parse error from Gemini:", err);
        throw new Error("Invalid JSON format from Gemini model");
      }

      const rawQuestions = Array.isArray(mcqData.questions) ? mcqData.questions : [];

      const normalized = rawQuestions
        .map((q, index) => {
          const allOptions = [q.option_a, q.option_b, q.option_c, q.option_d];
          const letterOrder = ["A", "B", "C", "D"];
          const correctIndex = letterOrder.indexOf(q.correct_answer);

          if (
            !q.question ||
            allOptions.some((opt) => !opt) ||
            correctIndex === -1 ||
            !q.explanation
          ) {
            return null;
          }

          // { id, question, options[], correctIndex, explanation }.
          return {
            id: index + 1,
            question: q.question,
            options: allOptions,
            correctIndex,
            explanation: q.explanation
          };
        })
        .filter(Boolean);

      if (!normalized.length) {
        throw new Error("No valid questions generated");
      }

      return normalized;
    } catch (err) {
      console.error("Attempt " + attempt + " to generate questions failed:", err);
      lastError = err;
      await delay(300);
    }
  }

  throw lastError || new Error("Unknown error while generating questions from Gemini");
}

// This function asks AI to write a short feedback message based on the score.
// I keep the behaviour similar to the working reference: if AI fails, I fall
// back to a simple rule-based message so the UI still looks complete.
export async function generateFeedbackForScore({ score, total, topic }) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (apiKey) {
    try {

      const prompt =
                  `The user took a quiz on the topic "${topic}" and scored ${score} out of ${total}.\n` +
                  `Write a short, friendly 2–3 sentence feedback message that encourages them to keep learning.\n` +
                  `Return ONLY the feedback text.\n` +
                  `Do not add markdown, labels, or any extra commentary.`;


      const response = await fetch(
        "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-pro:generateContent?key=" +
          apiKey,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: prompt
                  }
                ]
              }
            ]
          })
        }
      );

      const result = await response.json();
      const text =
        result &&
        Array.isArray(result.candidates) &&
        result.candidates[0] &&
        result.candidates[0].content &&
        Array.isArray(result.candidates[0].content.parts) &&
        result.candidates[0].content.parts[0] &&
        result.candidates[0].content.parts[0].text
          ? result.candidates[0].content.parts[0].text
          : "";

      if (text) {
        return text;
      }
    } catch (err) {
      console.error("Failed to get feedback from Gemini, falling back to local message", err);
    }
  }

}


