import React, { useState, useEffect } from 'react';

const BookForm = ({ book, onSave, onCancel }) => {
  const [title, setTitle]               = useState('');
  const [author, setAuthor]             = useState('');
  const [category, setCategory]         = useState('');
  const [publishedYear, setPublishedYear] = useState('');

  useEffect(() => {
    if (book) {
      setTitle(book.title || ''); setAuthor(book.author || '');
      setCategory(book.category || ''); setPublishedYear(book.publishedYear || '');
    } else {
      setTitle(''); setAuthor(''); setCategory(''); setPublishedYear('');
    }
  }, [book]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const year = parseInt(publishedYear);
    if (isNaN(year) || year < 1 || year > new Date().getFullYear()) {
      alert('Please enter a valid published year.'); return;
    }
    onSave({ title, author, category, publishedYear: year });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Title</label>
        <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Book title" required />
      </div>
      <div className="form-group">
        <label>Author</label>
        <input type="text" value={author} onChange={e => setAuthor(e.target.value)} placeholder="Author name" required />
      </div>
      <div className="form-group">
        <label>Category</label>
        <input type="text" value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Fiction, Science" required />
      </div>
      <div className="form-group">
        <label>Published Year</label>
        <input type="number" value={publishedYear} onChange={e => setPublishedYear(e.target.value)}
          min="1" max={new Date().getFullYear()} placeholder="e.g. 2023" required />
      </div>
      <div className="form-actions">
        <button type="button" onClick={onCancel}>Cancel</button>
        <button type="submit">Save Book</button>
      </div>
    </form>
  );
};

export default BookForm;
