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

GitHub Link : https://github.com/Nss2k23/plumAssignment

```bash
npm install
npm run dev
```

Then open the printed URL in the browser (by default `http://localhost:5173`).

**Demo**

- Live : https://plum-assignment-seven.vercel.app/


### 2. Problem Understanding

- The app should:
  - Ask the user to choose a **topic** (e.g. Wellness, Tech Trends).
  - Call an **AI API** to generate **5 multiple-choice questions** in a **strict JSON format**.
  - Show one question at a time, allow **next / previous** navigation, and show a **progress bar**.
  - After finishing the quiz, call AI again to generate a **short feedback message** that uses the score.

**Assumptions**

- Each question has:
  - `id` (number),
  - `question` (string),
  - `options` (array of 4 strings),
  - `correctIndex` (number, 0–3).
- One topic is used per run (no mixing topics in the same quiz).
- No need for backend.

---

### 3. AI Prompts & Iterations

- **Initial prompt for questions**
    -
    "`You are an expert JSON-only quiz generator. Create exactly 5 multiple choice questions about "${topic}".\n` +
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
        `}`;"

- **prompt for custom feedback**
    -
    "  `The user took a quiz on the topic "${topic}" and scored ${score} out of ${total}.\n` +
        `Write a short, friendly 2–3 sentence feedback message that encourages them to keep learning.\n` +
        `Return ONLY the feedback text.\n` +
        `Do not add markdown, labels, or any extra commentary.`;"


- **Issues faced**
  - Slow while fetching API
  - Slow as we again fetch API for custum message after completing the quize.
  - Sometimes AI adds extra text like "Ofcourse here is message". I just add this "Return ONLY the feedback text.Do not add markdown, labels, or any extra commentary". It is working fine.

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
  - Contains all logic related to talking to AI.
  - **`generateQuestionsForTopic(topic)`**
    - Returns an array of 5 question objects with this shape:
      - `{ id, question, options, correctIndex }`
  - **`generateFeedbackForScore({ score, total, topic })`**
    - Returns a short string message that depends on the score ratio.
    - Meant to represent an AI-generated feedback message.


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

### 5. Screenshots 

![SS1](./screenshots/Screenshot%202025-12-04%20191818.png)
![SS2](./screenshots/Screenshot%202025-12-04%20185955.png)
![SS3](./screenshots/Screenshot%202025-12-04%20190120.png)
![SS4](./screenshots/Screenshot%202025-12-04%20190150.png)
![SS5](./screenshots/Screenshot%202025-12-04%20190228.png)
![SS6](./screenshots/Screenshot%202025-12-04%20185923.png)
![SS7](./screenshots/Screenshot%202025-12-04%20185944.png)
![SS8](./screenshots/Screenshot%202025-12-04%20185934.png)

---

### 6.Improvements
- No backend.Can build.
- Cant add authentication.
- Can let users allow to upload their notes and make mcq from it.
- Difficulty selector (easy / medium / hard).
- Timer or time taken per question.
- Animations when moving between questions.


---

### 7. Bonus Work
-Darker theme for a more comfortable reading experience.





