"use client";

import {usePerformance} from "../context/performanceContext";

export default function Home() {
  const {correctCount, incorrectCount} = usePerformance();
  const total = correctCount + incorrectCount;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return ( 
    <>
      <div className="container">
          <header>
            <div className="brand">
            <div className="logo">FF</div>
            <div>
              <h1 className="site">FlashFlow</h1>
              <p className="tag">flashcard decks • study mode • progress tracking</p>
            </div>
            </div>
          </header>

      <main>
        <section className="hero">
          <div>
            <h2>Create quickly. Study faster. Track progress.</h2>
            <p>Create, organize, and study digital flashcards — with deck management, quick study sessions, and visual progress tracking.</p>

            <div className="features">
              <div className="feature">
                <h4>Create & Organize</h4>
                <p className="small">Build study sets, assign cards to decks, and edit at any time. Keep materials tidy for every className and group.</p>
              </div>
              <div className="feature">
                <h4>Use Study Mode</h4>
                <p className="small">Use the Study Mode feature to quickly flip through decks and mark if you answered correctly or not.</p>
              </div>
              <div className="feature">
                <h4>Track Progress</h4>
                <p className="small">Personalized study metrics help you see your success percentage and streaks.</p>
              </div>
            </div>

            <div className="controls">
              
                <div className="progress-wrap">
                  <div className="small muted">Your Performance</div>
                  <div className="progress" aria-hidden="true">
                    <i style={{width: `${percentage}%`, background: "green", display: "block", height: "100%", transition: "width 0.5s"}}/>
                  </div>
                  <div className="small muted" style={{marginTop: "8px"}}>{percentage}% success rate · {total > 0 ? total : 0}-day streak  ·
                  </div>
                </div>
            </div>
          </div>
      </section>
      </main>

      <footer>
        <div>© FlashFlow — built for focused learners</div>
      </footer>
    </div>

      </>
  );
}

