## AI-Assisted Knowledge Quiz (Frontend)

This is a simple **React + JavaScript + Tailwind CSS** web app for the "AI-Assisted Knowledge Quiz"

The goal is to:

- Let the user pick a topic.
- Use an AI service to generate **5 MCQs in JSON format**.
- Show an interactive quiz (one question at a time) with navigation and a progress bar.
- Ask AI again at the end to generate a **custom feedback message** based on the score.

---

### 1. Project Setup & Demo

**Requirements**

- Node.js
- Internet connection (to call Gemini API)
- Google AI Studio API Key  (create a `.env` file in the **project root** and add:  VITE_GEMINI_API_KEY=YOUR_KEY )

**Install and run locally**

GitHub Link : 

```bash
npm install
npm run dev
```

Then open the printed URL in the browser (by default `http://localhost:5173`).

**Demo**

- You can host this using any static hosting that supports Vite builds (for example Netlify, Vercel, or GitHub Pages).
- For the assignment you would also provide a short screen recording that shows:
  - Topic selection
  - Loading state
  - Quiz navigation
  - Result screen with AI feedback

---

### 2. Problem Understanding

- The app should:
  - Ask the user to choose a **topic** (e.g. Wellness, Tech Trends).
  - Call an **AI API** to generate **5 multiple-choice questions** in a **strict JSON format**.
  - Show one question at a time, allow **next / previous** navigation, and show a **progress bar**.
  - After finishing the quiz, call AI again to generate a **short feedback message** that uses the score.
- The assignment also asks for:
  - Clear UX with loading and error states.
  - Good structure and state management.
  - Clean, understandable code (no unnecessary complexity).

**Assumptions**

- 5 questions per quiz are enough for this demo.
- Each question has:
  - `id` (number),
  - `question` (string),
  - `options` (array of 4 strings),
  - `correctIndex` (number, 0–3).
- One topic is used per run (no mixing topics in the same quiz).
- For the assignment, using a **mocked AI implementation** is acceptable, as long as the place to plug in the real AI API is clear.

---

### 3. AI Prompts & Iterations (template for you to fill)

This section is for you to fill in with the actual prompts you used when you integrate your real AI API. Example structure:

- **Initial prompt for questions (example idea, not actually used in code)**:
  - "You are a quiz generator. Produce exactly 5 multiple-choice questions about TOPIC. Return ONLY valid JSON with this shape: `{ 'questions': [ { 'id': number, 'question': string, 'options': [string,string,string,string], 'correctIndex': number } ] }`."
- **Issues faced**
  - Sometimes AI added explanations outside JSON.
  - Sometimes JSON shape was different or invalid.
- **Refined prompt**
  - Mention "No extra text, no markdown, only JSON".
  - Repeat the required keys: `id`, `question`, `options`, `correctIndex`.

When you work with a real AI API, you can paste the exact prompts and improvements you made here.

---

### 4. Architecture & Code Structure

**Entry point**

- `main.jsx`
  - Renders `App` inside `QuizProvider` (React context).

**Navigation / Screens**

- `App.jsx`
  - Controls which screen is visible using a simple `step` string from context:
    - `"topic"` – topic selection.
    - `"loadingQuestions"` – loading screen while questions are generated.
    - `"quiz"` – main quiz screen (questions + navigation).
    - `"loadingFeedback"` – loading screen while feedback is generated.
    - `"result"` – final results + feedback.
  - Shows a small error toast when something goes wrong while loading questions.

**State management**

- `state/QuizContext.jsx`
  - Uses React Context + `useState` (no external libraries).
  - Keeps all quiz-related state in one place:
    - `step` – which screen we are on.
    - `topic` – selected topic.
    - `questions` – array of question objects.
    - `currentIndex` – index of the current question.
    - `answers` – array of selected option indices (one per question).
    - `score` – total correct answers.
    - `error` – simple error message string.
  - Exposes `useQuiz()` hook to access and update this state from any component.

**AI service**

- `services/aiService.js`
  - Contains all logic related to talking to AI (currently mocked).
  - **`generateQuestionsForTopic(topic)`**
    - Returns an array of 5 question objects with this shape:
      - `{ id, question, options, correctIndex }`
    - Right now it:
      - Simulates network delay.
      - Returns hard-coded but topic-aware questions.
      - Uses a helper `parseJsonSafely` that validates JSON shape.
    - It is written in a way that you can **replace the mocked part with a real AI API call**.
  - **`generateFeedbackForScore({ score, total, topic })`**
    - Returns a short string message that depends on the score ratio.
    - Meant to represent an AI-generated feedback message.

**Where to insert your real AI API call**

- In `services/aiService.js`, inside `generateQuestionsForTopic(topic)`:

  - Look for the big comment:
    - `"===== PLACEHOLDER FOR REAL AI CALL ====="`
  - Replace the mocked block with your real API call, for example:

  ```js
  const response = await fetch("YOUR_AI_ENDPOINT_URL", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer YOUR_API_KEY"
    },
    body: JSON.stringify({
      // Example prompt idea – adjust as you like:
      prompt:
        "You are a quiz generator. Produce exactly 5 multiple-choice questions about the topic '" +
        topic +
        "'. " +
        "Return ONLY valid JSON with this shape: { \"questions\": [ { \"id\": number, \"question\": string, \"options\": [string,string,string,string], \"correctIndex\": number } ] } " +
        "No explanations, no markdown, no extra text."
    })
  });

  const rawText = await response.text();
  const data = await parseJsonSafely(rawText);
  return data.questions;
  ```

- In `generateFeedbackForScore`, you can do something similar:

  ```js
  const response = await fetch("YOUR_AI_ENDPOINT_URL", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer YOUR_API_KEY"
    },
    body: JSON.stringify({
      prompt:
        "The user took a quiz on " +
        topic +
        " and scored " +
        score +
        " out of " +
        total +
        ". " +
        "Write a short, friendly, 2–3 sentence feedback message for them."
    })
  });

  const result = await response.json();
  return result.message; // or however your API returns the text
  ```

**Screens / Components**

- `components/TopicSelection.jsx`
  - Screen 1: user picks a topic (Wellness or Tech Trends).
  - On click:
    - Sets topic.
    - Clears old state.
    - Sets step to `"loadingQuestions"`.
    - Calls `generateQuestionsForTopic`.
    - On success: stores questions + answers array, then goes to `"quiz"`.
    - On error: shows error and returns to `"topic"`.

- `components/LoadingScreen.jsx`
  - Simple loader with a spinner and a message.
  - Used for both question generation and feedback generation.

- `components/QuestionCard.jsx`
  - Reusable question component.
  - Props:
    - `question`, `questionNumber`, `totalQuestions`, `selectedIndex`, `onSelectOption`.
  - Shows:
    - Progress bar.
    - Question text.
    - Four options with clear selected state.

- `components/QuizScreen.jsx`
  - Screen 3: main quiz view.
  - Uses context to:
    - Read `topic`, `questions`, `answers`, `currentIndex`.
    - Update selected option.
    - Navigate `Next` and `Previous`.
  - Handles "Finish Quiz":
    - Calculates score.
    - Calls `generateFeedbackForScore`.
    - Stores feedback (and score) in `sessionStorage` for the result screen.
    - Moves to `"result"` step.

- `components/ResultScreen.jsx`
  - Screen 4: shows the final score and feedback.
  - Reads `topic`, `score`, `questions`, `error` from context.
  - Loads saved feedback from `sessionStorage`.
  - Shows:
    - Score and accuracy.
    - AI feedback block (or fallback message).
  - Buttons:
    - "Back to topics" – start new quiz.
    - "Review questions" – go back to quiz screen.

---

### 5. Screenshots / Screen Recording

For submission, you can capture:

- Topic selection screen.
- Loading screen while fetching questions.
- Quiz screen showing:
  - A question.
  - Progress bar.
  - Next / Previous buttons.
- Result screen with:
  - Score.
  - AI feedback text.

Add these images or a link to a screen recording here when you prepare your final submission.

---

### 6. Known Issues / Improvements

Current limitations / possible improvements:

- **AI is mocked**:
  - The current implementation uses hard-coded questions and feedback.
  - Improvement: connect a real AI model and fine-tune prompts for better variety and difficulty levels.
- **Accessibility**:
  - Basic keyboard focus styles are present via Tailwind.
  - Improvement: add ARIA roles and finer keyboard control for radio-like selection.
- **Question review**:
  - Result screen only lets you review questions in the same quiz flow.
  - Improvement: add a detailed review screen showing which options were correct/incorrect.

You can expand this list with any issues or trade-offs you notice while testing.

---

### 7. Bonus Work (Ideas)

Possible extra features you could add:

- Dark / light theme toggle.
- Difficulty selector (easy / medium / hard).
- Timer or time taken per question.
- Animations when moving between questions.
- More topics with dynamic topic list from a configuration file.

You can mention any extra polish you actually implement here.


