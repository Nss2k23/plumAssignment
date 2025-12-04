import React from "react";
import { useQuiz } from "../state/QuizContext";

// Very small shared loading screen. I reuse it for both the "generating
// questions" state and the "generating feedback" state.
export default function LoadingScreen({ message }) {
  const { step } = useQuiz();

  // I vary the main label slightly based on what the app is currently waiting for.
  const label =
    step === "loadingFeedback"
      ? "Asking AI to generate feedback..."
      : "Asking AI to generate your quiz...";

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      {/* Centered card with spinner and one or two lines of text. */}
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl bg-slate-900/80 p-8 shadow-xl border border-slate-800">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-teal-400 border-t-transparent" />
        <p className="text-base font-medium text-slate-100">{label}</p>
        {message ? <p className="text-sm text-slate-400 text-center">{message}</p> : null}
      </div>
    </div>
  );
}

