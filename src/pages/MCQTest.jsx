import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Clock, AlertTriangle, ArrowRight, CheckCircle } from 'lucide-react';
import './MCQTest.css';
import { mcqQuestions } from '../data/mcqData';

export default function MCQTest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(15 * 60); // 15 mins
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [violations, setViolations] = useState(() => {
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    return existingData.level1?.tabSwitches || 0;
  });
  const violationRef = React.useRef(violations);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmitted) {
        const newVal = violationRef.current + 1;
        violationRef.current = newVal;
        setViolations(newVal);
        
        // Silently persist immediately in localStorage
        const storageKey = `responses_${user.email}`;
        const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
        if (!existingData.level1) {
          existingData.level1 = {};
        }
        existingData.level1.tabSwitches = newVal;
        localStorage.setItem(storageKey, JSON.stringify(existingData));
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isSubmitted, user.email]);

  useEffect(() => {
    if (timeLeft <= 0 && !isSubmitted) {
      handleTermination("Time up! Test submitted automatically.");
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted]);

  const handleOptionSelect = (qId, option) => {
    if (isSubmitted) return;
    setAnswers(prev => ({
      ...prev,
      [qId]: option
    }));
  };

  const handleTermination = (reason) => {
    if (isSubmitted) return;
    alert(reason);
    handleSubmit(true);
    navigate('/dashboard');
  };

  const handleSubmit = (isTerminated = false) => {
    setIsSubmitted(true);
    
    // Calculate score
    let score = 0;
    mcqQuestions.forEach(q => {
      if (answers[q.id] === q.answer) score++;
    });

    // Save to local storage
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    
    existingData.level1 = {
      answers,
      score,
      total: mcqQuestions.length,
      timeTaken: (15 * 60) - timeLeft,
      isTerminated,
      tabSwitches: violationRef.current
    };
    
    localStorage.setItem(storageKey, JSON.stringify(existingData));
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="mcq-container animate-fade-in">
      <header className="test-header glass-panel sticky-header">
        <div className="test-title">
          <h2>Level 1: Multiple Choice Questions</h2>
          <p>Answer all 15 questions</p>
        </div>
        
        <div className={`timer ${timeLeft < 300 ? 'warning' : ''}`}>
          <Clock size={24} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </header>

      <div className="questions-container">
        {mcqQuestions.map((q, index) => (
          <div key={q.id} className="question-card glass-panel">
            <h3 className="question-text">
              <span className="q-number">{index + 1}.</span> {q.text}
            </h3>
            <div className="options-grid">
              {q.options.map((opt, i) => (
                <div 
                  key={i} 
                  className={`option ${answers[q.id] === opt ? 'selected' : ''}`}
                  onClick={() => handleOptionSelect(q.id, opt)}
                >
                  <div className="radio-circle">
                    {answers[q.id] === opt && <div className="radio-fill"></div>}
                  </div>
                  <span>{opt}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="test-footer glass-panel">
        {!isSubmitted ? (
          <button 
            className="btn btn-primary submit-test-btn"
            onClick={() => handleSubmit(false)}
            disabled={false}
          >
            {Object.keys(answers).length < mcqQuestions.length 
              ? `Answered ${Object.keys(answers).length}/${mcqQuestions.length} Questions` 
              : 'Submit Level 1 Assessment'}
          </button>
        ) : (
          <div className="post-submit">
            <div className="success-msg">
              <CheckCircle size={24} color="var(--success)" />
              <h3>Level 1 Completed Successfully</h3>
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/dashboard')}
            >
              Return to Dashboard <ArrowRight size={18} style={{ marginLeft: '8px' }}/>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
