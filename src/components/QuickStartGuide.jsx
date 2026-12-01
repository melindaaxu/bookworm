import { useState } from "react";

//each step that is a part of the guide, add or remove to change guide
const STEPS = [
  { title: "Search for a book", text: "Type a title into the search bar on Home, or go to New post, to look up a book you have read." },
  { title: "Rate it", text: "Pick loved, fine, or disliked. You can also write a review if you want to." },
  { title: "Compare books", text: "You will be shown two books at a time. Pick the one you liked more, and after a few picks we find where the new book fits in your list." },
  { title: "My Books", text: "Your ranked list is in My Books. Your top book is always a 10.0, and every other score is based on where the book sits in your list." },
  { title: "Your feed", text: "Home shows your last ranking, what your friends ranked most recently, a book recommendation, and books that are trending." },
];


// onFinish is to be called when the guide is skiipped or finished
export default function QuickStartGuide({ onFinish }) {
  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  return (
    <div className="guide-backdrop">
      <section className="guide">
        <p className="guide-count">Step {step + 1} of {STEPS.length}</p>
        <h2>{STEPS[step].title}</h2>
        <p>{STEPS[step].text}</p>

        
        <div className="guide-actions">
          <button onClick={onFinish}>Skip</button>
          {isLast ? (
            <button onClick={onFinish}>Done</button>
          ) : (
            <button onClick={() => setStep(step + 1)}>Next</button>
          )}
        </div>
      </section>
    </div>
  );
}