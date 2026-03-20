import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, FileText, Code2, LogOut, CheckCircle, XCircle, Download, Check, X, Search } from 'lucide-react';
import { mcqQuestions } from '../data/mcqData';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [candidatesData, setCandidatesData] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);

  useEffect(() => {
    // Collect all candidate responses from localStorage
    const data = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('responses_')) {
            const email = key.replace('responses_', '');
            const responses = JSON.parse(localStorage.getItem(key));
            data.push({ email, ...responses });
        }
    }
    setCandidatesData(data);
  }, []);

  const calculateTotalScore = (level1) => {
    if (!level1) return 0;
    return Math.round((level1.score / level1.total) * 100);
  };

  const downloadPDF = async () => {
    const element = document.getElementById('candidate-report');
    if (!element) return;
    
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0f172a'
    });
    
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`assessment_${selectedCandidate.email}.pdf`);
  };

  const handleReset = (email) => {
    if (window.confirm(`Are you sure you want to reset all progress for ${email}?`)) {
      localStorage.removeItem(`responses_${email}`);
      
      // Refresh list
      const data = [];
      for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key.startsWith('responses_')) {
              const e = key.replace('responses_', '');
              const responses = JSON.parse(localStorage.getItem(key));
              data.push({ email: e, ...responses });
          }
      }
      setCandidatesData(data);
      setSelectedCandidate(null);
    }
  };

  return (
    <div className="admin-container animate-fade-in">
      <header className="admin-header glass-panel">
        <div className="header-left">
          <div className="icon-wrapper sm">
            <Users size={24} color="white" />
          </div>
          <div>
            <h2>Admin Dashboard</h2>
            <p>Candidate Assessment Results</p>
          </div>
        </div>
        <button onClick={logout} className="btn btn-secondary btn-sm">
          <LogOut size={16} style={{marginRight: '6px'}}/> Logout
        </button>
      </header>

      <div className="admin-content">
        <div className="candidate-list glass-panel">
          <div className="panel-header">
            <h3>Candidates</h3>
            <div className="search-bar">
              <Search size={16} />
              <input type="text" placeholder="Search..." className="search-input" />
            </div>
          </div>
          
          <div className="list-body">
            {candidatesData.length === 0 ? (
              <div className="empty-state">No candidates have taken the test yet.</div>
            ) : (
              candidatesData.map((candidate, idx) => (
                <div 
                  key={idx} 
                  className={`candidate-item ${selectedCandidate?.email === candidate.email ? 'active' : ''}`}
                  onClick={() => setSelectedCandidate(candidate)}
                >
                  <div className="avatar">{candidate.email.charAt(0).toUpperCase()}</div>
                  <div className="cand-info">
                    <h4>{candidate.email}</h4>
                    <span className="cand-status">
                      {candidate.level3 ? 'Completed' : 'In Progress'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="candidate-details glass-panel">
          {selectedCandidate ? (
            <div className="details-wrapper">
                <div className="admin-actions mb-1">
                  <button onClick={downloadPDF} className="btn btn-primary btn-sm">
                    <Download size={16} /> Export PDF
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm text-error border-error"
                    onClick={() => handleReset(selectedCandidate.email)}
                  >
                    <XCircle size={16} /> Reset Progress
                  </button>
                </div>

                <div id="candidate-report">
                  <div className="details-header">
                    <h3>{selectedCandidate.email}'s Assessment</h3>
                  </div>

                  <div className="assessment-sections">
                {/* Level 1 Details */}
                <div className="section-card">
                  <div className="section-header">
                    <h4><FileText size={18} /> Level 1: MCQ</h4>
                    {selectedCandidate.level1 ? (
                      selectedCandidate.level1.isTerminated ? (
                        <span className="badge error">Terminated</span>
                      ) : (
                        <span className="badge success">Completed</span>
                      )
                    ) : (
                      <span className="badge pending">Pending</span>
                    )}
                  </div>
                  {selectedCandidate.level1 && (
                    <div className="section-body">
                      <div className="stat-grid mb-1">
                        <div className="stat">
                          <span className="stat-label">Score</span>
                          <span className="stat-value">{selectedCandidate.level1.score} / {selectedCandidate.level1.total}</span>
                        </div>
                        <div className="stat">
                          <span className="stat-label">Time Taken</span>
                          <span className="stat-value">{Math.floor(selectedCandidate.level1.timeTaken / 60)}m {selectedCandidate.level1.timeTaken % 60}s</span>
                        </div>
                      </div>

                      <div className="mcq-review-table mt-1">
                        <h4>Detailed Answer Review</h4>
                        <div className="review-list">
                          {mcqQuestions.map((q) => {
                            const userAns = selectedCandidate.level1.answers[q.id];
                            const isCorrect = userAns === q.answer;
                            return (
                              <div key={q.id} className={`review-item ${isCorrect ? 'correct' : 'incorrect'}`}>
                                <div className="review-q">
                                  <span>{q.id}.</span> {q.text}
                                </div>
                                <div className="review-ans-grid">
                                  <div className="ans-block">
                                    <span className="label">User:</span>
                                    <span className="val">{userAns || 'Not Answered'}</span>
                                    {isCorrect ? <Check size={14} className="text-success" /> : <X size={14} className="text-error" />}
                                  </div>
                                  {!isCorrect && (
                                    <div className="ans-block">
                                      <span className="label">Correct:</span>
                                      <span className="val text-success">{q.answer}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Level 2 Details */}
                <div className="section-card">
                  <div className="section-header">
                    <h4><Code2 size={18} /> Level 2: Palindrome Check</h4>
                    {selectedCandidate.level2 ? (
                      selectedCandidate.level2.isTerminated ? (
                        <span className="badge error">Terminated</span>
                      ) : (
                        <span className="badge success">Completed</span>
                      )
                    ) : (
                      <span className="badge pending">Pending</span>
                    )}
                  </div>
                  {selectedCandidate.level2 && (
                    <div className="section-body code-review">
                      <div className="stat-grid mb-1">
                        <div className="stat">
                          <span className="stat-label">Test Cases Passed</span>
                          <span className={`stat-value ${selectedCandidate.level2.testResults?.passed === selectedCandidate.level2.testResults?.total ? 'text-success' : 'text-error'}`}>
                            {selectedCandidate.level2.testResults?.passed || 0} / {selectedCandidate.level2.testResults?.total || 0}
                          </span>
                        </div>
                      </div>
                      <div className="code-viewer">
                        <pre><code>{selectedCandidate.level2.code}</code></pre>
                      </div>
                    </div>
                  )}
                </div>

                {/* Level 3 Details */}
                <div className="section-card">
                  <div className="section-header">
                    <h4><Code2 size={18} /> Level 3: Two Sum</h4>
                    {selectedCandidate.level3 ? (
                      selectedCandidate.level3.isTerminated ? (
                        <span className="badge error">Terminated</span>
                      ) : (
                        <span className="badge success">Completed</span>
                      )
                    ) : (
                      <span className="badge pending">Pending</span>
                    )}
                  </div>
                  {selectedCandidate.level3 && (
                    <div className="section-body code-review">
                       <div className="stat-grid mb-1">
                        <div className="stat">
                          <span className="stat-label">Test Cases Passed</span>
                          <span className={`stat-value ${selectedCandidate.level3.testResults?.passed === selectedCandidate.level3.testResults?.total ? 'text-success' : 'text-error'}`}>
                            {selectedCandidate.level3.testResults?.passed || 0} / {selectedCandidate.level3.testResults?.total || 0}
                          </span>
                        </div>
                      </div>
                      <div className="code-viewer">
                        <pre><code>{selectedCandidate.level3.code}</code></pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
            <div className="empty-state">
              <Users size={48} color="var(--surface-border)" />
              <p>Select a candidate to view detailed assessment results.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
