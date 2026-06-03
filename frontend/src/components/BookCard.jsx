import React from 'react';

const EMOJI_MAP = { fiction:'📗', science:'🔬', history:'🏛️', fantasy:'🧙', biography:'👤', 'self-help':'💡', technology:'💻', romance:'💝' };
const catEmoji = (cat) => {
  const k = cat?.toLowerCase() || '';
  for (const [key, em] of Object.entries(EMOJI_MAP)) if (k.includes(key)) return em;
  return '📘';
};

const BookCard = ({ book, onEdit, onDelete }) => (
  <div className="book-card">
    <div className="book-icon">{catEmoji(book.category)}</div>
    <h3>{book.title}</h3>
    <div className="book-meta" style={{ marginBottom: 0 }}>
      <p><strong>Author:</strong> {book.author}</p>
      <p><strong>Category:</strong> <span className="book-badge">{book.category}</span></p>
      <p><strong>Year:</strong> {book.publishedYear}</p>
    </div>
    <div className="book-actions">
      <button className="btn-edit" onClick={() => onEdit(book)}>✏️ Edit</button>
      <button className="btn-delete" onClick={() => onDelete(book._id)}>🗑️ Delete</button>
    </div>
  </div>
);

export default BookCard;
