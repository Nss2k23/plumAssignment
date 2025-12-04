import React from "react";
import { useQuiz } from "./state/QuizContext";
import TopicSelection from "./components/TopicSelection";
import LoadingScreen from "./components/LoadingScreen";
import QuizScreen from "./components/QuizScreen";
import ResultScreen from "./components/ResultScreen";
import ReviewScreen from "./components/ReviewScreen";

// This component is the top-level router for my tiny app. I do not use
// react-router here; instead I switch on a simple "step" value from context.
export default function App() {
  const { step, error } = useQuiz();

  // I treat the app like a tiny state machine and render one screen based on "step".
  let content = null;

  if (step === "topic") {
    content = <TopicSelection />;
  } else if (step === "loadingQuestions") {
    content = (
      <LoadingScreen message="We are generating 5 multiple choice questions based on your selected topic." />
    );
  } else if (step === "quiz") {
    content = <QuizScreen />;
  } else if (step === "loadingFeedback") {
    content = (
      <LoadingScreen message="We are analysing your score and preparing a short, personalised feedback message." />
    );
  } else if (step === "result") {
    content = <ResultScreen />;
  } else if (step === "review") {
    content = <ReviewScreen />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900">
      {content}
      {error && step === "topic" ? (
        <div className="fixed bottom-4 left-1/2 w-full max-w-md -translate-x-1/2 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200 shadow-lg">
          {error}
        </div>
      ) : null}
    </div>
  );
}


