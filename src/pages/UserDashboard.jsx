import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, PlayCircle, CheckCircle2, Lock, XCircle } from 'lucide-react';
import './UserDashboard.css';

export default function UserDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [userState, setUserState] = useState({});
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Check local storage for test progress
    const storedResponses = localStorage.getItem(`responses_${user.email}`);
    if (storedResponses) {
      const data = JSON.parse(storedResponses);
      setUserState(data);
      let currProgress = 0;
      if (data.level1 && !data.level1.isTerminated && data.level1.passedAll) currProgress = 1;
      if (data.level2 && !data.level2.isTerminated && data.level2.passedAll && currProgress === 1) currProgress = 2;
      if (data.level3 && !data.level3.isTerminated && data.level3.passedAll && currProgress === 2) currProgress = 3;
      setProgress(currProgress);
    }
  }, [user.email]);

  const levels = [
    {
      id: 1,
      title: 'Level 1: SQL Easy (30 mins)',
      desc: 'Master SQL basics: CREATE TABLE, INSERT, UPDATE, DELETE, and SELECT.',
      path: '/coding/easy',
      isCompleted: userState.level1 && !userState.level1.isTerminated && userState.level1.passedAll,
      isLocked: false
    },
    {
      id: 2,
      title: 'Level 2: SQL Medium (45 mins)',
      desc: 'Query data with WHERE, ORDER BY, DISTINCT, GROUP BY, and HAVING.',
      path: '/coding/medium',
      isCompleted: userState.level2 && !userState.level2.isTerminated && userState.level2.passedAll,
      isLocked: progress < 1
    },
    {
      id: 3,
      title: 'Level 3: SQL Hard (60 mins)',
      desc: 'Solve complex database scenarios using JOINs, subqueries, and window functions.',
      path: '/coding/hard',
      isCompleted: userState.level3 && !userState.level3.isTerminated && userState.level3.passedAll,
      isLocked: progress < 2
    }
  ];

  const handleResetAllProgress = () => {
    if (window.confirm("Are you sure you want to reset all your test progress? This will clear all your answers and start fresh.")) {
      localStorage.removeItem(`responses_${user.email}`);
      setUserState({});
      setProgress(0);
      window.location.reload();
    }
  };

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header glass-panel">
        <div>
          <h2>Welcome, {user.name}</h2>
          <p>Complete the assessment modules sequentially.</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleResetAllProgress} className="btn btn-secondary text-error border-error">
            Reset Progress
          </button>
          <button onClick={logout} className="btn btn-secondary">
            <LogOut size={18} style={{ marginRight: '8px' }} />
            Logout
          </button>
        </div>
      </header>

      <div className="levels-container">
        {levels.map(level => (
          <div key={level.id} className={`level-card glass-panel ${level.isLocked ? 'locked' : ''} ${level.isCompleted ? 'completed' : ''}`}>
            <div className="level-info">
              <h3>{level.title}</h3>
              <p>{level.desc}</p>
            </div>

            <div className="level-action">
              {userState[`level${level.id}`]?.isTerminated ? (
                <div className="status-badge error">
                  <XCircle size={18} /> Terminated
                </div>
              ) : level.isCompleted ? (
                <div className="status-badge success">
                  <CheckCircle2 size={18} /> Completed
                </div>
              ) : level.isLocked ? (
                <div className="status-badge locked">
                  <Lock size={18} /> Locked
                </div>
              ) : (
                <button
                  className="btn btn-primary"
                  onClick={() => navigate(level.path)}
                >
                  <PlayCircle size={18} style={{ marginRight: '8px' }} />
                  Start Level {level.id}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {progress === 3 && (
        <div className="completion-banner glass-panel animate-fade-in">
          <h3>🎉 Assessment Completed!</h3>
          <p>You have successfully completed all levels. The admin will review your responses.</p>
        </div>
      )}
    </div>
  );
}
