import React, { createContext, useContext, useState } from "react";

// I keep all quiz-related state (topic, questions, answers, etc.) in a single
// React context so every screen can read and update the same data.
const QuizContext = createContext(null);

export function QuizProvider({ children }) {
  // This tells the app which screen to show at any moment.
  // I treat it like a very small state machine with a handful of string values.
  const [step, setStep] = useState("topic"); // "topic" | "loadingQuestions" | "quiz" | "loadingFeedback" | "result" | "review"

  // I store the chosen topic so I can send it to the AI service and show it
  // in the header on the quiz and result screens.
  const [topic, setTopic] = useState("");

  // Once the AI returns questions I drop the full list here.
  const [questions, setQuestions] = useState([]);

  // This is the index of whichever question the user is currently looking at.
  const [currentIndex, setCurrentIndex] = useState(0);

  // For each question I store which option index the user picked (or null
  // if they have not answered that question yet).
  const [answers, setAnswers] = useState([]);

  // I keep the final score separately so the result and feedback logic can
  // read it without having to recalculate every time.
  const [score, setScore] = useState(0);

  // Any user-facing error message (for example when the AI call fails) lives here.
  const [error, setError] = useState("");

  // I group everything I want to expose to the rest of the app into one object.
  const value = {
    step,
    setStep,
    topic,
    setTopic,
    questions,
    setQuestions,
    currentIndex,
    setCurrentIndex,
    answers,
    setAnswers,
    score,
    setScore,
    error,
    setError
  };

  // Every screen sits inside this provider in main.jsx so they can all
  // share the same quiz state.
  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

// I use this hook instead of calling useContext directly so the call sites
// look a bit cleaner and I get a clear error if something is misused.
export function useQuiz() {
  const ctx = useContext(QuizContext);
  if (!ctx) {
    throw new Error("useQuiz must be used inside QuizProvider");
  }
  return ctx;
}

