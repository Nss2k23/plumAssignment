import React from "react";
import { useQuiz } from "../state/QuizContext";
import QuestionCard from "./QuestionCard";
import { generateFeedbackForScore } from "../services/aiService";

// This screen handles the main quiz flow: showing one question at a time,
// letting the user move back and forth, and finally finishing to get feedback.
export default function QuizScreen() {
  const {
    topic,
    questions,
    currentIndex,
    setCurrentIndex,
    answers,
    setAnswers,
    setScore,
    setStep,
    setError
  } = useQuiz();

  // These values change whenever quiz state changes and keep the JSX concise.
  const totalQuestions = questions.length;
  const currentQuestion = questions[currentIndex];

  function handleSelectOption(optionIndex) {
    // I never mutate the answers array directly; instead I copy and replace
    // just the current index. This keeps React state updates predictable.
    const updated = [...answers];
    updated[currentIndex] = optionIndex;
    setAnswers(updated);
  }

  function goToNext() {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  }

  function goToPrevious() {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  }

  function calculateScore(selectedAnswers) {
    // I walk through all questions and count how many answers match correctIndex.
    let count = 0;
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (selectedAnswers[i] === q.correctIndex) {
        count += 1;
      }
    }
    return count;
  }

  async function handleFinishQuiz() {
    const finalAnswers = answers;
    const score = calculateScore(finalAnswers);
    setScore(score);

    // Once the user finishes, I show a loading state while I ask AI for feedback
    // based on this score. This matches the assignment requirement that feedback
    // is generated after completion and takes the score into account.
    setStep("loadingFeedback");
    setError("");

    try {
      const feedback = await generateFeedbackForScore({
        score,
        total: totalQuestions,
        topic
      });

      // I keep the feedback in sessionStorage so the result screen can read it
      // without extending my context API even further. This keeps the global
      // state focused on quiz data only.
      window.sessionStorage.setItem(
        "ai-quiz-feedback",
        JSON.stringify({ feedback, score, total: totalQuestions })
      );

      setStep("result");
    } catch (err) {
      console.error(err);
      setError("We could not get feedback from AI. Please try again.");
      setStep("result");
    }
  }

  const selectedIndex = answers[currentIndex];
  const hasAnsweredAll = answers.every((value) => value !== null);

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Topic</p>
            <p className="text-base font-semibold text-slate-100">{topic}</p>
          </div>
          <button
            type="button"
            onClick={() => setStep("topic")}
            className="rounded-lg border border-slate-700 px-3 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Change topic
          </button>
        </div>

        <QuestionCard
          question={currentQuestion}
          questionNumber={currentIndex + 1}
          totalQuestions={totalQuestions}
          selectedIndex={selectedIndex}
          onSelectOption={handleSelectOption}
        />

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={goToPrevious}
            disabled={currentIndex === 0}
            className={[
              "rounded-xl px-4 py-2 text-sm font-medium transition",
              currentIndex === 0
                ? "cursor-not-allowed border border-slate-800 bg-slate-900/60 text-slate-500"
                : "border border-slate-700 bg-slate-900/80 text-slate-100 hover:bg-slate-800"
            ].join(" ")}
          >
            Previous
          </button>

          <div className="flex items-center gap-3">
            <p className="text-xs text-slate-400">
              Answered {answers.filter((a) => a !== null).length} / {totalQuestions}
            </p>

            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                onClick={goToNext}
                className="rounded-xl border border-teal-500 bg-teal-500/90 px-4 py-2 text-sm font-semibold text-slate-950 shadow hover:bg-teal-400"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinishQuiz}
                disabled={!hasAnsweredAll}
                className={[
                  "rounded-xl px-4 py-2 text-sm font-semibold shadow transition",
                  hasAnsweredAll
                    ? "border border-teal-500 bg-teal-500/90 text-slate-950 hover:bg-teal-400"
                    : "cursor-not-allowed border border-slate-800 bg-slate-900/60 text-slate-500"
                ].join(" ")}
              >
                Finish Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


