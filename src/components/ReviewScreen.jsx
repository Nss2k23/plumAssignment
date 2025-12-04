import React from "react";
import { useQuiz } from "../state/QuizContext";

// After finishing the quiz the user can come here to see, for every question,
// which option was correct, what they picked, and a short explanation.
export default function ReviewScreen() {
  const { topic, questions, answers, setStep } = useQuiz();

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      {/* Big scrollable card that shows all questions and explanations. */}
      <div className="w-full max-w-3xl space-y-6 rounded-2xl bg-slate-900/80 p-8 shadow-xl border border-slate-800">
        {/* Header row with topic on the left and a back button on the right. */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Topic</p>
            <p className="text-base font-semibold text-slate-100">{topic}</p>
          </div>
          <button
            type="button"
            onClick={() => setStep("result")}
            className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-medium text-slate-100 hover:bg-slate-800"
          >
            Back to results
          </button>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-slate-50">Review Questions</h2>
          <p className="mt-1 text-sm text-slate-300">
            Below you can see your answer, the correct answer, and a short explanation for each
            question.
          </p>
        </div>

        {/* Scrollable column that renders one review card per question. */}
        <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-1">
          {questions.map((question, index) => {
            const userAnswerIndex = answers[index];
            const correctIndex = question.correctIndex;
            const isCorrect = userAnswerIndex === correctIndex;

            return (
              <div
                key={question.id ?? index}
                className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4"
              >
                {/* Small header above each question card with index. */}
                <p className="mb-1 text-xs font-medium text-slate-400">
                  Question {index + 1} of {questions.length}
                </p>
                <p className="mb-3 text-sm font-semibold text-slate-50">{question.question}</p>

                {/* Middle section: list of the options with colours indicating
                    which was correct and which one the user picked. */}
                <div className="space-y-2 text-sm">
                  {question.options.map((option, optionIndex) => {
                    const isUserChoice = userAnswerIndex === optionIndex;
                    const isRightAnswer = correctIndex === optionIndex;

                    // I change the border and background based on whether this was correct
                    // and/or the option the user picked.
                    let borderClass = "border-slate-700";
                    let bgClass = "bg-slate-900/60";
                    let textClass = "text-slate-100";

                    if (isRightAnswer) {
                      borderClass = "border-emerald-500";
                      bgClass = "bg-emerald-500/10";
                    }

                    if (isUserChoice && !isRightAnswer) {
                      borderClass = "border-red-500/70";
                      bgClass = "bg-red-500/10";
                    }

                    return (
                      <div
                        key={optionIndex}
                        className={[
                          "flex items-start justify-between rounded-xl border px-3 py-2",
                          borderClass,
                          bgClass
                        ].join(" ")}
                      >
                        <div className={textClass}>
                          <span className="font-medium">Option {optionIndex + 1}.</span>{" "}
                          <span>{option}</span>
                        </div>
                        <div className="ml-3 flex flex-col items-end text-[10px] font-semibold uppercase tracking-wide">
                          {isRightAnswer ? (
                            <span className="text-emerald-300">Correct answer</span>
                          ) : null}
                          {isUserChoice && !isRightAnswer ? (
                            <span className="text-red-300">Your choice</span>
                          ) : null}
                          {isUserChoice && isRightAnswer ? (
                            <span className="text-emerald-300">You chose this</span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation card only if the AI returned a non-empty explanation. */}
                {typeof question.explanation === "string" && question.explanation.trim().length > 0 && (
                  <div className="mt-3 rounded-xl border border-slate-700 bg-slate-900/80 p-3">
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Why this answer is correct
                    </p>
                    <p className="text-sm text-slate-100">{question.explanation}</p>
                  </div>
                )}

                {/* One-line summary at the bottom of each card saying whether
                    I got this particular question right or wrong. */}
                <p className="mt-2 text-xs font-medium text-slate-300">
                  Result:{" "}
                  <span className={isCorrect ? "text-emerald-300" : "text-red-300"}>
                    {isCorrect ? "You answered this question correctly." : "You answered this question incorrectly."}
                  </span>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}


