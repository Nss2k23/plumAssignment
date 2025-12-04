import React, { useEffect, useState } from "react";
import { useQuiz } from "../state/QuizContext";

// This screen shows the final score and the AI feedback message that we asked
// for after the user finished the quiz.
export default function ResultScreen() {
  const { topic, score, questions, error, setStep } = useQuiz();
  const total = questions.length;

  // I keep the feedback text local to this screen and load it from sessionStorage.
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const stored = window.sessionStorage.getItem("ai-quiz-feedback");
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed.feedback === "string") {
          setFeedback(parsed.feedback);
        }
      } catch {
        // If something goes wrong while parsing I just ignore it and show
        // the generic fallback message instead of crashing the page.
      }
    }
  }, []);

  const scoreLabel = `${score} / ${total}`;

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      {/* Main results card in the centre of the screen. */}
      <div className="w-full max-w-xl space-y-6 rounded-2xl bg-slate-900/80 p-8 shadow-xl border border-slate-800">
        {/* Topic label at the top so I can see which quiz these results belong to. */}
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-400">Topic</p>
          <p className="text-base font-semibold text-slate-100">{topic}</p>
        </div>

        {/* Heading + short description of what this screen is about. */}
        <div>
          <h2 className="text-2xl font-bold text-slate-50">Your Results</h2>
          <p className="mt-1 text-sm text-slate-300">
            Here is your score and a personalised feedback message powered by AI.
          </p>
        </div>

        {/* Compact score summary card with raw score and accuracy percentage. */}
        <div className="flex items-center justify-between rounded-2xl bg-slate-950/60 p-4 border border-slate-800">
          <div>
            <p className="text-xs text-slate-400">Score</p>
            <p className="text-3xl font-bold text-teal-400">{scoreLabel}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Accuracy</p>
            <p className="text-xl font-semibold text-slate-100">
              {total > 0 ? Math.round((score / total) * 100) : 0}%
            </p>
          </div>
        </div>

        {/* AI feedback block. If I do not have any text I fall back to a simple sentence. */}
        {feedback ? (
          <div className="rounded-2xl border border-teal-500/40 bg-teal-500/10 p-4">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-teal-300">
              AI Feedback
            </p>
            <p className="text-sm text-slate-100">{feedback}</p>
          </div>
        ) : (
          <p className="text-sm text-slate-400">
            Feedback could not be loaded this time. You can retake the quiz to ask AI again.
          </p>
        )}

        {error ? <p className="text-sm text-red-400">{error}</p> : null}

        {/* Bottom row buttons: restart with a new topic or jump to the detailed review. */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep("topic")}
            className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-800"
          >
            Back to topics
          </button>
          <button
            type="button"
            onClick={() => setStep("review")}
            className="rounded-xl border border-teal-500 bg-teal-500/90 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-teal-400"
          >
            Review questions
          </button>
        </div>
      </div>
    </div>
  );
}


