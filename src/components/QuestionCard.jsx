import React from "react";

// Small presentational component that just draws one question, the progress bar
// and the list of options. It does not know any quiz logic; it simply calls
// back when the user picks an option.
export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedIndex,
  onSelectOption
}) {
  if (!question) {
    return null;
  }

  return (
    // Outer card container for the whole question block.
    <div className="rounded-2xl bg-slate-900/80 p-6 shadow-lg border border-slate-800">
      {/* Top row: text "Question X of Y" and percent complete. */}
      <div className="mb-3 flex items-center justify-between text-xs font-medium text-slate-400">
        <span>
          Question {questionNumber} of {totalQuestions}
        </span>
        <span>
          {Math.round((questionNumber / totalQuestions) * 100)}
          % complete
        </span>
      </div>

      {/* Horizontal progress bar that visually shows how far I am in the quiz. */}
      <div className="mb-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full bg-teal-400 transition-all"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      {/* The actual question text. */}
      <h2 className="mb-4 text-lg font-semibold text-slate-50">{question.question}</h2>

      {/* List of answer options. Each one is a full-width button. */}
      <div className="space-y-3">
        {question.options.map((option, index) => {
          const isSelected = selectedIndex === index;

          return (
            <button
              key={index}
              type="button"
              onClick={() => onSelectOption(index)}
              className={[
                "w-full rounded-xl border px-4 py-3 text-left text-sm transition",
                isSelected
                  ? "border-teal-400 bg-teal-500/20 text-teal-100"
                  : "border-slate-700 bg-slate-800/60 text-slate-100 hover:border-teal-500 hover:bg-slate-800"
              ].join(" ")}
            >
              <span className="font-medium">Option {index + 1}.</span>{" "}
              <span className="text-slate-100">{option}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}


