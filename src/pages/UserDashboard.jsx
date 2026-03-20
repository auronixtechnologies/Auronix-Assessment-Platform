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
      if (data.level1 && !data.level1.isTerminated) currProgress = 1;
      if (data.level2 && !data.level2.isTerminated) currProgress = 2;
      if (data.level3 && !data.level3.isTerminated) currProgress = 3;
      setProgress(currProgress);
    }
  }, [user.email]);

  const levels = [
    {
      id: 1,
      title: 'Level 1: Multiple Choice (15 mins)',
      desc: 'Test your fundamental knowledge in Python data structures and behaviors.',
      path: '/mcq',
      isCompleted: userState.level1 && !userState.level1.isTerminated,
      isLocked: false
    },
    {
      id: 2,
      title: 'Level 2: Coding Easy (60 mins)',
      desc: 'Implement a two-pointer palindrome check.',
      path: '/coding/easy',
      isCompleted: userState.level2 && !userState.level2.isTerminated,
      isLocked: progress < 1
    },
    {
      id: 3,
      title: 'Level 3: Coding Medium (60 mins)',
      desc: 'Solve the classic Two Sum problem using a two-pointer approach.',
      path: '/coding/medium',
      isCompleted: userState.level3 && !userState.level3.isTerminated,
      isLocked: progress < 2
    }
  ];

  return (
    <div className="dashboard-container animate-fade-in">
      <header className="dashboard-header glass-panel">
        <div>
          <h2>Welcome, {user.name}</h2>
          <p>Complete the assessment modules sequentially.</p>
        </div>
        <button onClick={logout} className="btn btn-secondary">
          <LogOut size={18} style={{ marginRight: '8px' }} />
          Logout
        </button>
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
