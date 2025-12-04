import React from "react";
import { useQuiz } from "../state/QuizContext";
import { generateQuestionsForTopic } from "../services/aiService";

// Simple button I reuse for each topic so the layout code stays readable.
function TopicButton({ label, onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full max-w-xs rounded-xl bg-slate-800 px-6 py-4 text-lg font-medium text-slate-50 shadow-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 focus:ring-offset-slate-950 transition"
    >
      {label}
    </button>
  );
}

// First screen of the app: user picks a topic and I trigger the AI call for questions.
export default function TopicSelection() {
  const { setTopic, setQuestions, setStep, setCurrentIndex, setAnswers, setScore, setError } =
    useQuiz();

  async function handleChooseTopic(chosenTopic) {
    // When I pick a new topic I reset everything from any previous quiz run.
    setTopic(chosenTopic);
    setError("");
    setQuestions([]);
    setAnswers([]);
    setScore(0);
    setCurrentIndex(0);

    // This switches the UI to a loading state while I wait for the AI.
    setStep("loadingQuestions");

    try {
      // AI service returns 5 questions (with options, correct index and explanation).
      const questions = await generateQuestionsForTopic(chosenTopic);
      setQuestions(questions);

      // Answer list mirrors the question list by index, starting with all "unanswered".
      setAnswers(new Array(questions.length).fill(null));

      // Once I have questions I send the user straight into the quiz screen.
      setStep("quiz");
    } catch (err) {
      console.error(err);
      setError("Sorry, we could not load questions. Please try again.");
      setStep("topic");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      {/* Main intro card that holds the title, description and topic buttons. */}
      <div className="w-full max-w-xl rounded-2xl bg-slate-900/80 p-8 shadow-xl border border-slate-800">
        <h1 className="mb-2 text-3xl font-bold text-slate-50">AI-Assisted Knowledge Quiz</h1>
        <p className="mb-6 text-sm text-slate-300">
          Pick a topic to generate 5 multiple choice questions. You can move back and forth between questions and review everything at the end.
        </p>

        {/* Section title above the stacked topic buttons. */}
        <h2 className="mb-4 text-lg font-semibold text-slate-100">Select a topic</h2>

        {/* Vertical list of topic buttons. I keep them centred on the card. */}
        <div className="flex flex-col items-center gap-3">
          <TopicButton label="Wellness" onClick={() => handleChooseTopic("Wellness")} />
          <TopicButton label="Tech Trends" onClick={() => handleChooseTopic("Tech Trends")} />
          <TopicButton
            label="Programming Basics"
            onClick={() => handleChooseTopic("Programming Basics")}
          />
          <TopicButton label="Biology" onClick={() => handleChooseTopic("Biology")} />
        </div>
      </div>
    </div>
  );
}

