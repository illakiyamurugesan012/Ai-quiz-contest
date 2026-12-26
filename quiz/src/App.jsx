
import React, { useState, useEffect } from "react";
import "./App.css";

function App() {

  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);

  // Generate Quiz
  const generateQuiz = async () => {
    try {
      const response = await fetch("http://localhost:5000/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic })
      });

      const data = await response.json();

      setQuestions(data.questions);
      setQuestion(0);
      setAnswers({});
      setShowScore(false);

    } catch (error) {
      alert("Quiz generation failed");
    }
  };

  // Select Answer
  const selectAnswer = (index) => {
    setAnswers({
      ...answers,
      [question]: index
    });
  };

  // Submit Quiz
  const submitQuiz = async () => {

    let total = 0;

    questions.forEach((q, index) => {
      if (Number(answers[index]) === Number(q.correctAnswer)) {
        total++;
      }
    });

    setScore(total);

    // Save Score
    await fetch("http://localhost:5000/save-score", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name,
        score: total
      })
    });

    setShowScore(true);
    getLeaderboard();
  };

  // Get Leaderboard
  const getLeaderboard = async () => {
    const response = await fetch("http://localhost:5000/leaderboard");
    const data = await response.json();
    setLeaderboard(data);
  };

  // Refresh Leaderboard Every 5 Seconds
  useEffect(() => {
    if (showScore) {
      getLeaderboard();

      const timer = setInterval(() => {
        getLeaderboard();
      }, 5000);

      return () => clearInterval(timer);
    }
  }, [showScore]);

  return (
    <div className="container">

      <h1>AI QUIZ CONTEST</h1>
      <h4>Test Your Knowledge</h4>

      {!showScore && questions.length === 0 && (
        <div>
          <input
            type="text"
            placeholder="Enter Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="text"
            placeholder="Enter Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />

          <button onClick={generateQuiz}>Generate Quiz</button>
        </div>
      )}

      {questions.length > 0 && !showScore && (
        <div>
          <h3>Question {question + 1} / {questions.length}</h3>

          <p>{questions[question].question}</p>

          {questions[question].options.map((option, index) => (
            <label className="option" key={index}>
              <input
                type="radio"
                name="answer"
                checked={answers[question] === index}
                onChange={() => selectAnswer(index)}
              />
              <span>{option}</span>
            </label>
          ))}

          {question < questions.length - 1 ? (
            <button
              disabled={answers[question] === undefined}
              onClick={() => setQuestion(question + 1)}
            >
              Next
            </button>
          ) : (
            <button
              disabled={answers[question] === undefined}
              onClick={submitQuiz}
            >
              Submit
            </button>
          )}
        </div>
      )}

      {showScore && (
        <div>
          <h2>Quiz Completed!</h2>
          <h3>{name}</h3>
          <h2>Your Score: {score}/{questions.length}</h2>

          <h2>🏆 Public Leaderboard</h2>

          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Name</th>
                <th>Score</th>
              </tr>
            </thead>

            <tbody>
              {leaderboard.map((person, index) => (
                <tr key={person._id}>
                  <td>{index + 1}</td>
                  <td>{person.name}</td>
                  <td>{person.score}</td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>
      )}

    </div>
  );
}

export default App;
