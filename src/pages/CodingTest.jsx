import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { codingQuestions } from '../data/questions';
import { Clock, Play, CheckCircle, Code2, AlertTriangle, ArrowRight } from 'lucide-react';
import './CodingTest.css';

export default function CodingTest() {
  const { level } = useParams(); // 'easy' or 'medium'
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const questionData = codingQuestions[level];
  const [code, setCode] = useState(questionData?.starterCode || '');
  const [timeLeft, setTimeLeft] = useState(questionData?.timeLimit || 3600);
  const [isRunning, setIsRunning] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [violations, setViolations] = useState(0);
  const violationRef = React.useRef(0);
  const [showWarning, setShowWarning] = useState(false);
  const [pyodide, setPyodide] = useState(null);
  const [isPyodideLoading, setIsPyodideLoading] = useState(true);

  useEffect(() => {
    async function initPyodide() {
      try {
        if (!window.loadPyodide) {
           // Fallback if not loaded in index.html yet
           const script = document.createElement("script");
           script.src = "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js";
           script.onload = async () => {
             const py = await window.loadPyodide();
             setPyodide(py);
             setIsPyodideLoading(false);
           };
           document.head.appendChild(script);
        } else {
          const py = await window.loadPyodide();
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
        violationRef.current += 1;
        setViolations(violationRef.current);
        
        if (violationRef.current >= 3) {
          handleTermination("Test terminated immediately: Maximum tab switches (3) exceeded.");
        } else {
          setShowWarning(true);
          setTimeout(() => setShowWarning(false), 3000);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [isSubmitted]);

  useEffect(() => {
    if (!questionData) navigate('/dashboard');
    
    // Check if already submitted
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    if (existingData[`level${questionData.id}`]) {
       setIsSubmitted(true);
    }
  }, [level, navigate, questionData, user.email]);

  useEffect(() => {
    if (timeLeft <= 0 && !isSubmitted) {
      handleTermination("Time up! Test submitted automatically.");
      return;
    }

    if (isSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isSubmitted]);

  const runTests = async () => {
    if (!pyodide) return alert("Pyodide is still loading, please wait...");
    setIsRunning(true);
    setTestResults(null);
    
    try {
      // Capture stdout
      await pyodide.runPythonAsync(`
import sys
import io
sys.stdout = io.StringIO()
      `);

      // Build python payload
      const fullCode = questionData.testCodeTemplate(code);
      
      // Execute
      await pyodide.runPythonAsync(fullCode);
      
      // Get output
      const stdout = await pyodide.runPythonAsync("sys.stdout.getvalue()");
      const outputs = stdout.trim().split('\n');

      // Check results
      let passed = 0;
      const results = questionData.testCases.map((tc, idx) => {
        const actual = outputs[idx] !== undefined ? outputs[idx].trim() : 'Error/No Output';
        const isPass = actual.replace(/\s/g, '').toLowerCase() === tc.expected.replace(/\s/g, '').toLowerCase();
        if (isPass) passed++;
        return { ...tc, actual, isPass };
      });

      setTestResults({
        passed,
        total: questionData.testCases.length,
        details: results,
        stderr: '' // Pyodide stderr can be captured similarly if needed
      });
      
    } catch (error) {
      console.error('Execution error:', error);
      alert(`Execution Error: ${error.message}. Please check your code syntax.`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleTermination = (reason) => {
    if (isSubmitted) return;
    alert(reason);
    handleSubmit(true);
    navigate('/dashboard');
  };

  const handleSubmit = (isTerminated = false) => {
    setIsSubmitted(true);
    
    const storageKey = `responses_${user.email}`;
    const existingData = JSON.parse(localStorage.getItem(storageKey) || '{}');
    
    existingData[`level${questionData.id}`] = {
      code,
      testResults,
      timeTaken: questionData.timeLimit - timeLeft,
      isTerminated
    };
    
    localStorage.setItem(storageKey, JSON.stringify(existingData));
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return h > 0 ? `${h}:${m}:${s}` : `${m}:${s}`;
  };

  if (isPyodideLoading) {
    return (
      <div className="pyodide-loading-container">
        <div className="loader large"></div>
        <h3>Initializing Python Environment</h3>
        <p>This may take a few seconds on the first load...</p>
      </div>
    );
  }

  if (!questionData) return null;

  return (
    <div className="coding-container animate-fade-in">
      {showWarning && (
        <div className="anti-cheat-warning animate-fade-in">
          <AlertTriangle size={24} />
          <div>
            <strong>Warning!</strong>
            <p>Tab switching is not allowed. Violation {violations}/3</p>
          </div>
        </div>
      )}
      <header className="test-header glass-panel">
        <div className="test-title">
          <h2>Level {questionData.id}: {questionData.title}</h2>
        </div>
        
        <div className={`timer ${timeLeft < 300 ? 'warning' : ''}`}>
          <Clock size={24} />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </header>

      <div className="workspace">
        <div className="problem-panel glass-panel">
          <div className="panel-header">
            <Code2 size={20} className="text-primary"/>
            <h3>Problem Description</h3>
          </div>
          <div className="problem-body">
            <p>{questionData.description}</p>
            
            <div className="test-cases-example">
              <h4>Example Cases:</h4>
              {questionData.testCases.slice(0, 3).map((tc, i) => (
                <div key={i} className="example-block">
                  <span className="var-type">Input:</span> <code>{tc.input}</code><br/>
                  <span className="var-type">Output:</span> <code>{tc.expected}</code>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="editor-panel glass-panel">
          <div className="panel-header">
            <h3>Python 3</h3>
            <div className="editor-actions">
              {!isSubmitted && (
                <>
                  <button 
                    className="btn btn-secondary btn-sm" 
                    onClick={runTests}
                    disabled={isRunning}
                  >
                    {isRunning ? <span className="loader sm"></span> : <><Play size={16} /> Run Tests</>}
                  </button>
                  <button 
                    className="btn btn-primary btn-sm"
                    onClick={() => handleSubmit(false)}
                    disabled={!testResults || testResults.passed === 0}
                  >
                    Submit Level {questionData.id}
                  </button>
                </>
              )}
            </div>
          </div>
          
          <textarea 
            className="code-editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck="false"
            disabled={isSubmitted}
          />

          {testResults && (
            <div className="console-panel">
              <div className="console-header">
                <h4>Execution Results {testResults.error ? '' : `(${testResults.passed}/${testResults.total} Passed)`}</h4>
              </div>
              <div className="console-body">
                {testResults.error ? (
                  <div className="text-error">{testResults.error}</div>
                ) : testResults.stderr ? (
                  <div className="text-error">
                    <strong>Error Output:</strong>
                    <pre>{testResults.stderr}</pre>
                  </div>
                ) : (
                  <div className="test-results-list">
                    {testResults.details.map((res, i) => (
                      <div key={i} className={`test-result-item ${res.isPass ? 'pass' : 'fail'}`}>
                        <div className="res-icon">
                          {res.isPass ? <CheckCircle size={16} /> : <AlertTriangle size={16} />}
                        </div>
                        <div className="res-details">
                          <div>Input: <code>{res.input}</code></div>
                          <div>Expected: <code>{res.expected}</code> | Actual: <code>{res.actual}</code></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {isSubmitted && (
            <div className="success-overlay">
              <div className="success-card glass-panel">
                <CheckCircle size={48} color="var(--success)" />
                <h2>Level Completed!</h2>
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
