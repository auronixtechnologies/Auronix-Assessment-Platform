import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Users, FileText, Code2, LogOut, CheckCircle, XCircle, Download, Check, X, Search } from 'lucide-react';
import { codingQuestions } from '../data/questions';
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
    console.log("LocalStorage Keys:", Object.keys(localStorage));
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('responses_')) {
            const email = key.replace('responses_', '');
            try {
                const responses = JSON.parse(localStorage.getItem(key) || '{}');
                console.log(`Parsed responses for ${email}:`, responses);
                data.push({ email, ...responses });
            } catch (error) {
                console.error("Error parsing response for key " + key, error);
            }
        }
    }
    console.log("Final candidatesData loaded in AdminDashboard:", data);
    setCandidatesData(data);
  }, []);

  const calculateTotalScore = (level1) => {
    if (!level1) return 0;
    return Math.round((level1.score / level1.total) * 100);
  };

  const downloadPDF = async () => {
    const element = document.getElementById('candidate-report');
    if (!element) return;

    // Add a temporary style to ensure the element expands to its full content height
    const originalStyle = element.style.cssText;
    element.style.height = 'auto';
    element.style.overflow = 'visible';

    // Also need to handle the internal scrollable container
    const sections = element.querySelector('.assessment-sections');
    const originalSectionsStyle = sections ? sections.style.cssText : '';
    if (sections) {
      sections.style.height = 'auto';
      sections.style.overflow = 'visible';
    }

    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#0f172a',
      logging: false,
      windowHeight: element.scrollHeight,
      windowWidth: element.scrollWidth
    });

    // Restore original styles
    element.style.cssText = originalStyle;
    if (sections) sections.style.cssText = originalSectionsStyle;

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    const totalPdfHeight = (imgHeight * pdfWidth) / imgWidth;
    let heightLeft = totalPdfHeight;
    let position = 0;

    // Page 1
    pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalPdfHeight);
    heightLeft -= pdfHeight;

    // Add additional pages if needed
    while (heightLeft > 0) {
      position = heightLeft - totalPdfHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalPdfHeight);
      heightLeft -= pdfHeight;
    }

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
          <LogOut size={16} style={{ marginRight: '6px' }} /> Logout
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
                  {/* Render SQL Level 1 */}
                  {selectedCandidate.level1 ? (
                    <div className="section-card">
                      <div className="section-header">
                        <h4><Code2 size={18} /> Level 1: SQL Easy</h4>
                        {selectedCandidate.level1.isTerminated ? (
                          <span className="badge error">Terminated</span>
                        ) : (
                          <span className="badge success">Completed</span>
                        )}
                      </div>
                      <div className="section-body">
                        <div className="stat-grid mb-1">
                          <div className="stat">
                            <span className="stat-label">Passed Challenges</span>
                            <span className="stat-value text-success">
                              {codingQuestions.easy.filter(q => selectedCandidate.level1.results?.[q.id]?.passed).length} / {codingQuestions.easy.length}
                            </span>
                          </div>
                          {selectedCandidate.level1.timeTaken !== undefined && (
                            <div className="stat">
                              <span className="stat-label">Time Taken</span>
                              <span className="stat-value">
                                {Math.floor(selectedCandidate.level1.timeTaken / 60)}m {selectedCandidate.level1.timeTaken % 60}s
                              </span>
                            </div>
                          )}
                          <div className="stat">
                            <span className="stat-label">Tab Switches</span>
                            <span className="stat-value text-warning">
                              {selectedCandidate.level1.tabSwitches || 0}
                            </span>
                          </div>
                        </div>
                        <div className="sql-review-list mt-1">
                          {codingQuestions.easy.map((q) => {
                            const userAns = selectedCandidate.level1.answers?.[q.id];
                            const qRes = selectedCandidate.level1.results?.[q.id];
                            return (
                              <div key={q.id} className={`sql-review-item ${qRes?.passed ? 'correct' : 'incorrect'}`} style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid var(--surface-border)', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.4)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                  <strong style={{ fontSize: '0.95rem' }}>{q.title}</strong>
                                  {qRes?.passed ? (
                                    <span className="badge success" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}><Check size={12} /> Passed</span>
                                  ) : (
                                    <span className="badge error" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}><X size={12} /> Failed</span>
                                  )}
                                </div>
                                <pre style={{ margin: '0.5rem 0', padding: '0.75rem', background: '#0d1117', color: '#c9d1d9', borderRadius: '6px', overflowX: 'auto', fontSize: '0.85rem', fontFamily: 'Consolas, monospace' }}>
                                  <code>{userAns || '-- No query submitted'}</code>
                                </pre>
                                {qRes?.error && (
                                  <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: '0.5rem', background: 'rgba(239, 68, 68, 0.05)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                                    <strong>Error:</strong> {qRes.error}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="section-card">
                      <div className="section-header">
                        <h4><Code2 size={18} /> Level 1: SQL Easy</h4>
                        <span className="badge pending">Pending</span>
                      </div>
                    </div>
                  )}

                  {/* Render SQL Level 2 */}
                  {selectedCandidate.level2 ? (
                    <div className="section-card">
                      <div className="section-header">
                        <h4><Code2 size={18} /> Level 2: SQL Medium</h4>
                        {selectedCandidate.level2.isTerminated ? (
                          <span className="badge error">Terminated</span>
                        ) : (
                          <span className="badge success">Completed</span>
                        )}
                      </div>
                      <div className="section-body">
                        <div className="stat-grid mb-1">
                          <div className="stat">
                            <span className="stat-label">Passed Challenges</span>
                            <span className="stat-value text-success">
                              {codingQuestions.medium.filter(q => selectedCandidate.level2.results?.[q.id]?.passed).length} / {codingQuestions.medium.length}
                            </span>
                          </div>
                          {selectedCandidate.level2.timeTaken !== undefined && (
                            <div className="stat">
                              <span className="stat-label">Time Taken</span>
                              <span className="stat-value">
                                {Math.floor(selectedCandidate.level2.timeTaken / 60)}m {selectedCandidate.level2.timeTaken % 60}s
                              </span>
                            </div>
                          )}
                          <div className="stat">
                            <span className="stat-label">Tab Switches</span>
                            <span className="stat-value text-warning">
                              {selectedCandidate.level2.tabSwitches || 0}
                            </span>
                          </div>
                        </div>
                        <div className="sql-review-list mt-1">
                          {codingQuestions.medium.map((q) => {
                            const userAns = selectedCandidate.level2.answers?.[q.id];
                            const qRes = selectedCandidate.level2.results?.[q.id];
                            return (
                              <div key={q.id} className={`sql-review-item ${qRes?.passed ? 'correct' : 'incorrect'}`} style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid var(--surface-border)', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.4)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                  <strong style={{ fontSize: '0.95rem' }}>{q.title}</strong>
                                  {qRes?.passed ? (
                                    <span className="badge success" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}><Check size={12} /> Passed</span>
                                  ) : (
                                    <span className="badge error" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}><X size={12} /> Failed</span>
                                  )}
                                </div>
                                <pre style={{ margin: '0.5rem 0', padding: '0.75rem', background: '#0d1117', color: '#c9d1d9', borderRadius: '6px', overflowX: 'auto', fontSize: '0.85rem', fontFamily: 'Consolas, monospace' }}>
                                  <code>{userAns || '-- No query submitted'}</code>
                                </pre>
                                {qRes?.error && (
                                  <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: '0.5rem', background: 'rgba(239, 68, 68, 0.05)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                                    <strong>Error:</strong> {qRes.error}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="section-card">
                      <div className="section-header">
                        <h4><Code2 size={18} /> Level 2: SQL Medium</h4>
                        <span className="badge pending">Pending</span>
                      </div>
                    </div>
                  )}

                  {/* Render SQL Level 3 */}
                  {selectedCandidate.level3 ? (
                    <div className="section-card">
                      <div className="section-header">
                        <h4><Code2 size={18} /> Level 3: SQL Hard</h4>
                        {selectedCandidate.level3.isTerminated ? (
                          <span className="badge error">Terminated</span>
                        ) : (
                          <span className="badge success">Completed</span>
                        )}
                      </div>
                      <div className="section-body">
                        <div className="stat-grid mb-1">
                          <div className="stat">
                            <span className="stat-label">Passed Challenges</span>
                            <span className="stat-value text-success">
                              {codingQuestions.hard.filter(q => selectedCandidate.level3.results?.[q.id]?.passed).length} / {codingQuestions.hard.length}
                            </span>
                          </div>
                          {selectedCandidate.level3.timeTaken !== undefined && (
                            <div className="stat">
                              <span className="stat-label">Time Taken</span>
                              <span className="stat-value">
                                {Math.floor(selectedCandidate.level3.timeTaken / 60)}m {selectedCandidate.level3.timeTaken % 60}s
                              </span>
                            </div>
                          )}
                          <div className="stat">
                            <span className="stat-label">Tab Switches</span>
                            <span className="stat-value text-warning">
                              {selectedCandidate.level3.tabSwitches || 0}
                            </span>
                          </div>
                        </div>
                        <div className="sql-review-list mt-1">
                          {codingQuestions.hard.map((q) => {
                            const userAns = selectedCandidate.level3.answers?.[q.id];
                            const qRes = selectedCandidate.level3.results?.[q.id];
                            return (
                              <div key={q.id} className={`sql-review-item ${qRes?.passed ? 'correct' : 'incorrect'}`} style={{ marginBottom: '1.5rem', padding: '1rem', border: '1px solid var(--surface-border)', borderRadius: '8px', background: 'rgba(15, 23, 42, 0.4)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                                  <strong style={{ fontSize: '0.95rem' }}>{q.title}</strong>
                                  {qRes?.passed ? (
                                    <span className="badge success" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}><Check size={12} /> Passed</span>
                                  ) : (
                                    <span className="badge error" style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}><X size={12} /> Failed</span>
                                  )}
                                </div>
                                <pre style={{ margin: '0.5rem 0', padding: '0.75rem', background: '#0d1117', color: '#c9d1d9', borderRadius: '6px', overflowX: 'auto', fontSize: '0.85rem', fontFamily: 'Consolas, monospace' }}>
                                  <code>{userAns || '-- No query submitted'}</code>
                                </pre>
                                {qRes?.error && (
                                  <div style={{ color: 'var(--error)', fontSize: '0.85rem', marginTop: '0.5rem', background: 'rgba(239, 68, 68, 0.05)', padding: '0.5rem', borderRadius: '4px', border: '1px solid rgba(239, 68, 68, 0.1)' }}>
                                    <strong>Error:</strong> {qRes.error}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="section-card">
                      <div className="section-header">
                        <h4><Code2 size={18} /> Level 3: SQL Hard</h4>
                        <span className="badge pending">Pending</span>
                      </div>
                    </div>
                  )}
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
