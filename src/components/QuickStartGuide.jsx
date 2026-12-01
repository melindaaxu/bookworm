import { useState } from "react";

//each step that is a part of the guide, add or remove to change guide
const STEPS = [
  { title: 'Find a book', text: 'Use the search bar at the top of Home, or open New post, to find a book you’ve read.' },
  { title: 'Say how you felt', text: 'Choose loved, fine, or disliked, and add a short review if you like.' },
  { title: 'Rank it', text: 'Pick which of two books you like more. A few quick picks place the new book in your list.' },
  { title: 'See your list', text: 'My Books shows your ranked list. Your #1 always scores 10.0, and the rest are scored by position.' },
  { title: 'Check your feed', text: 'Home shows what you ranked last, your friends’ latest ranking, a recommendation, and trending books.' },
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