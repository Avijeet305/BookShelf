import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { books } from '../services/api.jsx';
import BookForm from './BookForm.jsx';
import BookCard from './BookCard.jsx';

const Dashboard = () => {
  const [bookList, setBookList] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const userName = localStorage.getItem('userName') || 'User';
  const userRole = localStorage.getItem('userRole');
  const avatarLetter = userName.charAt(0).toUpperCase();

  useEffect(() => { fetchBooks(); }, []);

  const fetchBooks = async () => {
    try { const res = await books.getAll(); setBookList(res.data); }
    catch { setError('Failed to load books. Please refresh.'); }
  };

  const handleLogout = () => { localStorage.clear(); navigate('/login'); };

  const handleDeleteBook = async (id) => {
    if (!window.confirm('Delete this book?')) return;
    try { await books.delete(id); fetchBooks(); }
    catch (err) { setError(err.response?.data?.message || 'Failed to delete book.'); }
  };

  const handleSaveBook = async (bookData) => {
    try {
      if (editingBook) await books.update(editingBook._id, bookData);
      else await books.create(bookData);
      setShowModal(false); fetchBooks();
    } catch (err) { setError(err.response?.data?.message || 'Failed to save book.'); }
  };

  const filteredBooks = bookList.filter(book => {
    const q = searchQuery.toLowerCase();
    return (
      book.title?.toLowerCase().includes(q) ||
      book.author?.toLowerCase().includes(q) ||
      book.category?.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <nav className="navbar">
        <div className="nav-brand">
          <div className="nav-logo">📚</div>
          <span className="nav-brand-text">BookShelf</span>
        </div>

        {/* Search bar in navbar */}
        <div style={{ flex: 1, maxWidth: '400px', margin: '0 24px' }}>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)',
              fontSize: '16px', pointerEvents: 'none'
            }}>🔍</span>
            <input
              type="text"
              placeholder="Search by title, author or category..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px 8px 38px',
                borderRadius: '20px',
                border: '1.5px solid rgba(255,255,255,0.35)',
                background: 'rgba(255,255,255,0.15)',
                color: '#fff',
                fontSize: '14px',
                outline: 'none',
                backdropFilter: 'blur(4px)',
                boxSizing: 'border-box',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{
                  position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: 'rgba(255,255,255,0.7)',
                  cursor: 'pointer', fontSize: '16px', padding: '0'
                }}
              >✕</button>
            )}
          </div>
        </div>

        <div className="nav-actions">
          <div className="nav-user">
            <div className="nav-avatar">{avatarLetter}</div>
            <span>{userName} <span style={{ opacity: 0.6 }}>({userRole})</span></span>
          </div>
          {userRole === 'admin' && (
            <button className="btn-nav btn-nav-outline" onClick={() => navigate('/admin')}>Admin Panel</button>
          )}
          <button className="btn-nav btn-nav-solid" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <div className="container">
        {error && <div className="error" style={{ marginBottom: '20px' }}>{error}</div>}

        <div className="page-header">
          <div>
            <div className="page-title">My Library</div>
            <div className="page-subtitle">
              {searchQuery
                ? `${filteredBooks.length} result${filteredBooks.length !== 1 ? 's' : ''} for "${searchQuery}"`
                : bookList.length === 0 ? 'No books yet' : `${bookList.length} book${bookList.length > 1 ? 's' : ''} in your collection`}
            </div>
          </div>
          <button className="btn-nav btn-nav-solid" style={{ padding: '12px 24px', fontSize: '14px' }}
            onClick={() => { setEditingBook(null); setShowModal(true); }}>
            + Add Book
          </button>
        </div>

        {filteredBooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{searchQuery ? '🔍' : '📖'}</div>
            <div className="empty-title">{searchQuery ? 'No books found' : 'No books yet'}</div>
            <div className="empty-text">
              {searchQuery ? `No books match "${searchQuery}". Try a different search.` : 'Add your first book to get started!'}
            </div>
            {searchQuery && (
              <button className="btn-nav btn-nav-solid" style={{ marginTop: '16px' }} onClick={() => setSearchQuery('')}>
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="book-grid">
            {filteredBooks.map(book => (
              <BookCard key={book._id} book={book}
                onEdit={b => { setEditingBook(b); setShowModal(true); }}
                onDelete={handleDeleteBook} />
            ))}
          </div>
        )}

        {showModal && (
          <div className="modal" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <h3>{editingBook ? 'Edit Book' : 'Add New Book'}</h3>
              <BookForm book={editingBook} onSave={handleSaveBook} onCancel={() => setShowModal(false)} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
