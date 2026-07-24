import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { codingQuestions } from '../data/questions';
import { Clock, Play, CheckCircle, Code2, AlertTriangle, ArrowRight, Save, Database, AlertCircle, FileText, ChevronRight } from 'lucide-react';
import './CodingTest.css';

export default function CodingTest() {
  const { level } = useParams(); // 'easy', 'medium', 'hard'
  const { user } = useAuth();
  const navigate = useNavigate();

  const levelMap = { easy: 'level1', medium: 'level2', hard: 'level3' };
  const levelKey = levelMap[level];
  const levelTitleMap = { easy: 'Level 1: SQL Easy', medium: 'Level 2: SQL Medium', hard: 'Level 3: SQL Hard' };
  const levelTimeMap = { easy: 30 * 60, medium: 45 * 60, hard: 60 * 60 };

  const questions = codingQuestions[level] || [];
  const [activeIdx, setActiveIdx] = useState(0);

  const [answers, setAnswers] = useState(() => {
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    const savedLevelData = existingData[levelKey];
    if (savedLevelData && savedLevelData.answers) {
      return savedLevelData.answers;
    }
    const initial = {};
    questions.forEach((q) => {
      initial[q.id] = q.starterCode;
    });
    return initial;
  });

  const [results, setResults] = useState(() => {
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    const savedLevelData = existingData[levelKey];
    if (savedLevelData && savedLevelData.results) {
      return savedLevelData.results;
    }
    const initial = {};
    questions.forEach((q) => {
      initial[q.id] = { tested: false, passed: false, error: null };
    });
    return initial;
  });

  const [timeLeft, setTimeLeft] = useState(() => {
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    const savedLevelData = existingData[levelKey];
    if (savedLevelData && savedLevelData.timeLeft !== undefined) {
      return savedLevelData.timeLeft;
    }
    return levelTimeMap[level] || 1800;
  });

  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [violations, setViolations] = useState(() => {
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    return existingData[levelKey]?.tabSwitches || 0;
  });
  const violationRef = React.useRef(violations);
  const [pyodide, setPyodide] = useState(null);
  const [isPyodideLoading, setIsPyodideLoading] = useState(true);

  const activeQ = questions[activeIdx];
  const currentCode = answers[activeQ?.id] || '';
  const currentResult = results[activeQ?.id];

  useEffect(() => {
    async function initPyodide() {
      try {
        if (!window.loadPyodide) {
           const script = document.createElement("script");
           script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
           script.onload = async () => {
             const py = await window.loadPyodide();
             await py.loadPackage("sqlite3");
             setPyodide(py);
             setIsPyodideLoading(false);
           };
           document.head.appendChild(script);
        } else {
          const py = await window.loadPyodide();
          await py.loadPackage("sqlite3");
          setPyodide(py);
          setIsPyodideLoading(false);
        }
      } catch (err) {
        console.error("Pyodide init error:", err);
        setIsPyodideLoading(false);
      }
    }
    initPyodide();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && !isSubmitted) {
        const newVal = violationRef.current + 1;
        violationRef.current = newVal;
        setViolations(newVal);
        
        // Silently persist immediately in localStorage
        const storageKey = `responses_${user.email}`;
        const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
        if (!existingData[levelKey]) {
          existingData[levelKey] = {};
        }
        existingData[levelKey].tabSwitches = newVal;
        localStorage.setItem(storageKey, JSON.stringify(existingData));
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isSubmitted, user.email, levelKey]);

  useEffect(() => {
    if (!questions.length) navigate('/dashboard');
    
    // Check if already completed
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (existingData[levelKey] && existingData[levelKey].passedAll) {
       setIsSubmitted(true);
    }
  }, [level, navigate, questions, user.email, levelKey]);

  useEffect(() => {
    if (timeLeft <= 0 && !isSubmitted) {
      handleTermination("Time up! Test submitted automatically.");
      return;
    }

    if (isSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        const nextTime = prev - 1;
        // Keep saving time left to localStorage so page refresh doesn't reset it
        const storageKey = `responses_${user.email}`;
        const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
        if (existingData[levelKey]) {
          existingData[levelKey].timeLeft = nextTime;
          localStorage.setItem(storageKey, JSON.stringify(existingData));
        } else {
          existingData[levelKey] = { timeLeft: nextTime };
          localStorage.setItem(storageKey, JSON.stringify(existingData));
        }
        return nextTime;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted, levelKey, user.email]);

  const handleTermination = (reason) => {
    if (isSubmitted) return;
    alert(reason);
    handleSubmit(true);
    navigate('/dashboard');
  };

  const handleCodeChange = (newVal) => {
    setAnswers(prev => ({
      ...prev,
      [activeQ.id]: newVal
    }));
  };

  const validateQuery = async () => {
    if (!pyodide) return alert("Pyodide is still loading, please wait...");
    setIsRunning(true);
    
    try {
      // 1. Reset stdout
      await pyodide.runPythonAsync(`
import sys
import io
sys.stdout = io.StringIO()
      `);

      // 2. Load the verifyScript
      await pyodide.runPythonAsync(activeQ.verifyScript);

      // 3. Expose user query
      pyodide.globals.set("user_query", currentCode);

      // 4. Evaluate verify(user_query)
      const resultJson = await pyodide.runPythonAsync("json.dumps(verify(user_query))");
      const res = JSON.parse(resultJson);

      // 5. Save verification outcome
      const updatedResults = {
        ...results,
        [activeQ.id]: {
          tested: true,
          passed: res.passed,
          error: res.error
        }
      };
      setResults(updatedResults);

      // Update responses cache in localStorage
      const storageKey = `responses_${user.email}`;
      const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
      if (!existingData[levelKey]) existingData[levelKey] = {};
      existingData[levelKey].answers = {
        ...answers,
        [activeQ.id]: currentCode
      };
      existingData[levelKey].results = updatedResults;
      localStorage.setItem(storageKey, JSON.stringify(existingData));

    } catch (error) {
      console.error('SQL Execution error:', error);
      setResults(prev => ({
        ...prev,
        [activeQ.id]: {
          tested: true,
          passed: false,
          error: error.message
        }
      }));
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = (isTerminated = false) => {
    const allPassed = Object.values(results).every(r => r.passed);
    
    if (!allPassed && !isTerminated) {
      alert("Please ensure all 5 SQL questions pass validation before submitting!");
      return;
    }

    setIsSubmitted(true);
    
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    
    existingData[levelKey] = {
      answers,
      results,
      passedAll: allPassed,
      timeTaken: (levelTimeMap[level] || 1800) - timeLeft,
      isTerminated,
      tabSwitches: violationRef.current
    };
    
    localStorage.setItem(storageKey, JSON.stringify(existingData));
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  const allPassed = Object.values(results).every(r => r.passed);

  if (isPyodideLoading) {
    return (
      <div className="pyodide-loading-container">
        <div className="loader large"></div>
        <h3>Initializing SQLite Sandbox</h3>
        <p>Setting up in-browser SQL compilation environment...</p>
      </div>
    );
  }

  if (!activeQ) return null;

  return (
    <div className="coding-container animate-fade-in">
      <header className="test-header glass-panel">
        <div className="test-title">
          <h2>{levelTitleMap[level]}</h2>
        </div>
        
        <div className={`timer ${timeLeft < 300 ? 'warning' : ''}`}>
          <Clock size={24} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </header>

      <div className="workspace">
        {/* Navigation Sidebar for Questions */}
        <div className="questions-sidebar glass-panel">
          <div className="sidebar-header">
            <Database size={18} className="text-primary" />
            <h4>Questions ({questions.filter(q => results[q.id]?.passed).length}/{questions.length})</h4>
          </div>
          <div className="sidebar-list">
            {questions.map((q, idx) => {
              const res = results[q.id];
              let statusClass = 'pending';
              if (res?.tested) {
                statusClass = res.passed ? 'passed' : 'failed';
              }
              return (
                <button
                  key={q.id}
                  className={`sidebar-item ${idx === activeIdx ? 'active' : ''} ${statusClass}`}
                  onClick={() => setActiveIdx(idx)}
                >
                  <div className="q-nav-info">
                    <span className="q-num">Q{idx + 1}</span>
                    <span className="q-title-text">{q.title}</span>
                  </div>
                  <ChevronRight size={14} className="chevron" />
                </button>
              );
            })}
          </div>
          <div className="sidebar-footer">
            <button
              className="btn btn-primary w-full submit-level-btn"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitted || !allPassed}
            >
              <CheckCircle size={18} />
              Submit Level
            </button>
          </div>
        </div>

        {/* Problem description panel */}
        <div className="problem-panel glass-panel">
          <div className="panel-header">
            <FileText size={18} className="text-primary"/>
            <h3>Question {activeIdx + 1}: {activeQ.title}</h3>
          </div>
          <div className="problem-body">
            <div className="question-desc-section">
              <p style={{ whiteSpace: 'pre-line' }}>{activeQ.description}</p>
            </div>
          </div>
        </div>

        {/* Editor panel */}
        <div className="editor-panel glass-panel">
          <div className="panel-header">
            <h3>SQL Editor</h3>
            <div className="editor-actions">
              {!isSubmitted && (
                <button 
                  className="btn btn-secondary btn-sm" 
                  onClick={validateQuery}
                  disabled={isRunning}
                >
                  {isRunning ? <span className="loader sm"></span> : <><Play size={16} /> Validate Query</>}
                </button>
              )}
            </div>
          </div>
          
          <textarea 
            className="code-editor"
            value={currentCode}
            onChange={(e) => handleCodeChange(e.target.value)}
            spellCheck="false"
            disabled={isSubmitted}
            placeholder="Type your SQL query here..."
          />

          {currentResult?.tested && (
            <div className="console-panel">
              <div className="console-header">
                <h4>Validation Result</h4>
              </div>
              <div className="console-body">
                {currentResult.passed ? (
                  <div className="validation-success animate-fade-in">
                    <CheckCircle size={20} className="text-success" />
                    <div>
                      <strong className="text-success">Validation Successful!</strong>
                      <p>Your query successfully satisfied all requirements and constraints.</p>
                    </div>
                  </div>
                ) : (
                  <div className="validation-failed animate-fade-in">
                    <AlertCircle size={20} className="text-error" />
                    <div>
                      <strong className="text-error">Validation Failed</strong>
                      <pre className="error-message">{currentResult.error}</pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {isSubmitted && (
            <div className="success-overlay">
              <div className="success-card glass-panel animate-fade-in">
                <CheckCircle size={48} color="var(--success)" />
                <h2>Level Completed!</h2>
                <p>You've successfully solved all SQL challenges in this level.</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => navigate('/dashboard')}
                >
                  Back to Dashboard <ArrowRight size={18} style={{marginLeft:'8px'}}/>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
