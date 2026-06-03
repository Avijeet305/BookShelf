import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { admin, books } from '../services/api.jsx';

const COLORS = ['#6c63ff','#ff6584','#43cfb0','#ffa94d','#74c0fc','#f06595','#69db7c','#da77f2'];

/* ── SVG Pie Chart ── */
function PieChart({ data, size = 200 }) {
  if (!data || data.length === 0) return <p style={{ color: '#aaa', margin: 0 }}>No data available</p>;
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <p style={{ color: '#aaa', margin: 0 }}>No data available</p>;

  let cumAngle = -Math.PI / 2;
  const cx = size / 2, cy = size / 2, r = size / 2 - 12;

  const slices = data.map((d, i) => {
    const angle = (d.value / total) * 2 * Math.PI;
    const x1 = cx + r * Math.cos(cumAngle);
    const y1 = cy + r * Math.sin(cumAngle);
    cumAngle += angle;
    const x2 = cx + r * Math.cos(cumAngle);
    const y2 = cy + r * Math.sin(cumAngle);
    const large = angle > Math.PI ? 1 : 0;
    const midAngle = cumAngle - angle / 2;
    const lx = cx + r * 0.65 * Math.cos(midAngle);
    const ly = cy + r * 0.65 * Math.sin(midAngle);
    const pct = Math.round((d.value / total) * 100);
    return { path: `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} Z`, lx, ly, pct, color: COLORS[i % COLORS.length], label: d.label };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {slices.map((s, i) => (
        <g key={i}>
          <path d={s.path} fill={s.color} stroke="#fff" strokeWidth="2">
            <title>{s.label}: {s.pct}%</title>
          </path>
          {s.pct > 5 && (
            <text x={s.lx} y={s.ly} textAnchor="middle" dominantBaseline="middle"
              fill="#fff" fontSize="11" fontWeight="600">{s.pct}%</text>
          )}
        </g>
      ))}
    </svg>
  );
}

/* ── SVG Bar Chart ── */
function BarChart({ data, width = 480, height = 220 }) {
  if (!data || data.length === 0) return <p style={{ color: '#aaa', margin: 0 }}>No data available</p>;
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const padL = 36, padB = 36, padT = 20, padR = 16;
  const chartW = width - padL - padR;
  const chartH = height - padB - padT;
  const gap = chartW / data.length;
  const barW = Math.min(52, gap * 0.6);

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ overflow: 'visible' }}>
      {[0, 0.25, 0.5, 0.75, 1].map(f => {
        const y = padT + chartH * (1 - f);
        return (
          <g key={f}>
            <line x1={padL} y1={y} x2={padL + chartW} y2={y} stroke="#f0f0f0" strokeWidth="1" />
            <text x={padL - 6} y={y} textAnchor="end" dominantBaseline="middle" fontSize="10" fill="#bbb">
              {Math.round(maxVal * f)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const barH = Math.max((d.value / maxVal) * chartH, 2);
        const x = padL + gap * i + gap / 2 - barW / 2;
        const y = padT + chartH - barH;
        const label = d.label.length > 10 ? d.label.slice(0, 9) + '…' : d.label;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={barH} fill={COLORS[i % COLORS.length]} rx="5">
              <title>{d.label}: {d.value}</title>
            </rect>
            <text x={x + barW / 2} y={y - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill={COLORS[i % COLORS.length]}>
              {d.value}
            </text>
            <text x={x + barW / 2} y={padT + chartH + 16} textAnchor="middle" fontSize="10" fill="#888">
              {label}
            </text>
          </g>
        );
      })}
      <line x1={padL} y1={padT} x2={padL} y2={padT + chartH} stroke="#ddd" strokeWidth="1.5" />
      <line x1={padL} y1={padT + chartH} x2={padL + chartW} y2={padT + chartH} stroke="#ddd" strokeWidth="1.5" />
    </svg>
  );
}

function Legend({ data }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
      {data.map((d, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
          <div style={{ width: 12, height: 12, borderRadius: '3px', background: COLORS[i % COLORS.length], flexShrink: 0 }} />
          <span style={{ color: '#555' }}>{d.label} ({d.value})</span>
        </div>
      ))}
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div style={{
      background: '#fff', borderRadius: '16px', padding: '24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.07)', flex: '1 1 320px', minWidth: 0
    }}>
      <div style={{ fontWeight: '700', fontSize: '15px', color: '#2d3748', marginBottom: '18px' }}>{title}</div>
      {children}
    </div>
  );
}

/* ════════════ Main Component ════════════ */
const AdminDashboard = () => {
  const [users, setUsers]         = useState([]);
  const [allBooks, setAllBooks]   = useState([]);
  const [history, setHistory]     = useState([]);
  const [activeTab, setActiveTab] = useState('books');
  const [error, setError]         = useState('');
  const [loading, setLoading]     = useState(false);
  const navigate = useNavigate();

  // Single unified fetch — always loads all three so charts are always ready
  const fetchAll = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [u, b, h] = await Promise.all([
        admin.getUsers(),
        admin.getAllBooks(),
        admin.getHistory(),
      ]);
      setUsers(u.data);
      setAllBooks(b.data);
      setHistory(h.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user and all their books?')) return;
    try { await admin.deleteUser(userId); fetchAll(); }
    catch (err) { setError(err.response?.data?.message || 'Error deleting user'); }
  };

  const handleDeleteBook = async (bookId) => {
    if (!window.confirm('Delete this book?')) return;
    try { await books.delete(bookId); fetchAll(); }
    catch (err) { setError(err.response?.data?.message || 'Error deleting book'); }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/login'); };

  /* Chart data derived from state */
  const categoryData = Object.entries(
    allBooks.reduce((acc, b) => { const c = b.category || 'Unknown'; acc[c] = (acc[c] || 0) + 1; return acc; }, {})
  ).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);

  const ownerData = Object.entries(
    allBooks.reduce((acc, b) => { const n = b.createdBy?.name || 'Unknown'; acc[n] = (acc[n] || 0) + 1; return acc; }, {})
  ).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8);

  const actionData = Object.entries(
    history.reduce((acc, h) => { const a = h.action || 'unknown'; acc[a] = (acc[a] || 0) + 1; return acc; }, {})
  ).map(([label, value]) => ({ label, value }));

  return (
    <div>
      <nav className="navbar">
        <div className="nav-brand">
          <div className="nav-logo">⚙️</div>
          <span className="nav-brand-text">Admin Panel</span>
        </div>
        <div className="nav-actions">
          <button className="btn-nav btn-nav-outline" onClick={() => navigate('/dashboard')}>User Panel</button>
          <button className="btn-nav btn-nav-solid" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="container">
        {error && <div className="error" style={{ marginBottom: '20px' }}>{error}</div>}
        {loading && <div style={{ textAlign: 'center', padding: '12px', color: '#888', fontSize: '14px' }}>Loading...</div>}

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-icon">📚</div>
            <div><div className="stat-val">{allBooks.length}</div><div className="stat-label">Total Books</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div><div className="stat-val">{users.length}</div><div className="stat-label">Total Users</div></div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div><div className="stat-val">{history.length}</div><div className="stat-label">History Records</div></div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-bar">
          <button className={`tab-btn ${activeTab === 'books'   ? 'active' : ''}`} onClick={() => setActiveTab('books')}>📚 All Books</button>
          <button className={`tab-btn ${activeTab === 'users'   ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👥 Users</button>
          <button className={`tab-btn ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>📋 History</button>
          <button className={`tab-btn ${activeTab === 'charts'  ? 'active' : ''}`} onClick={() => setActiveTab('charts')}>📊 Charts</button>
        </div>

        {/* Books */}
        {activeTab === 'books' && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Title</th><th>Author</th><th>Category</th><th>Year</th><th>Owner</th><th>Action</th></tr></thead>
              <tbody>
                {allBooks.length === 0 && !loading && (
                  <tr><td colSpan="6" style={{ textAlign: 'center', color: '#aaa' }}>No books found</td></tr>
                )}
                {allBooks.map(book => (
                  <tr key={book._id}>
                    <td><strong>{book.title}</strong></td>
                    <td>{book.author}</td>
                    <td><span className="book-badge">{book.category}</span></td>
                    <td>{book.publishedYear}</td>
                    <td>{book.createdBy?.name || 'Unknown'}</td>
                    <td><button className="btn-tbl-del" onClick={() => handleDeleteBook(book._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Action</th></tr></thead>
              <tbody>
                {users.length === 0 && !loading && (
                  <tr><td colSpan="4" style={{ textAlign: 'center', color: '#aaa' }}>No users found</td></tr>
                )}
                {users.map(user => (
                  <tr key={user._id}>
                    <td><strong>{user.name}</strong></td>
                    <td>{user.email}</td>
                    <td><span className={`role-badge ${user.role}`}>{user.role}</span></td>
                    <td><button className="btn-tbl-del" onClick={() => handleDeleteUser(user._id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* History */}
        {activeTab === 'history' && (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Book Title</th><th>Action</th><th>User</th><th>Date & Time</th></tr></thead>
              <tbody>
                {history.length === 0 && !loading && (
                  <tr><td colSpan="4" style={{ textAlign: 'center', color: '#aaa' }}>No history records</td></tr>
                )}
                {history.map(record => (
                  <tr key={record._id}>
                    <td>{record.bookId?.title || 'Deleted Book'}</td>
                    <td><span className={`action-badge ${record.action}`}>{record.action}</span></td>
                    <td>{record.userId?.name || 'Unknown'}</td>
                    <td>{new Date(record.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Charts */}
        {activeTab === 'charts' && (
          <div>
            {allBooks.length === 0 && !loading ? (
              <div className="empty-state" style={{ marginTop: '32px' }}>
                <div className="empty-icon">📊</div>
                <div className="empty-title">No data yet</div>
                <div className="empty-text">Charts will appear once books are added to the system.</div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '20px' }}>
                  <ChartCard title="📖 Books by Category (Pie Chart)">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                      <PieChart data={categoryData} size={200} />
                      <Legend data={categoryData} />
                    </div>
                  </ChartCard>

                  <ChartCard title="⚡ Activity by Action (Pie Chart)">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                      <PieChart data={actionData} size={200} />
                      <Legend data={actionData} />
                    </div>
                  </ChartCard>
                </div>

                <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                  <ChartCard title="📊 Books per Category (Bar Chart)">
                    <div style={{ overflowX: 'auto' }}>
                      <BarChart data={categoryData} width={Math.max(480, categoryData.length * 75)} height={220} />
                    </div>
                  </ChartCard>

                  <ChartCard title="👤 Books per User (Bar Chart)">
                    <div style={{ overflowX: 'auto' }}>
                      <BarChart data={ownerData} width={Math.max(480, ownerData.length * 75)} height={220} />
                    </div>
                  </ChartCard>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
