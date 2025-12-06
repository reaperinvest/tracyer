import { useState, useEffect } from 'react';
import { getNotes, createNote, deleteNote } from '../services/api';
import { Trash2, Plus } from 'lucide-react';

function Home() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      const result = await getNotes();
      setNotes(result.data);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      await createNote({ title, content });
      setTitle('');
      setContent('');
      fetchNotes();
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

  const handleDelete = async (id) => {
    // Soft delete confirmation
    if (!window.confirm('Move this note to trash?')) return;
    try {
      await deleteNote(id);
      fetchNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  return (
    <div className="main-content">
      <div className="sidebar">
        <form onSubmit={handleSubmit} className="note-form">
          <h2>Add New Note</h2>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input-field"
          />
          <textarea
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="textarea-field"
          />
          <button type="submit" className="btn-primary">
            <Plus size={16} /> Add Note
          </button>
        </form>
      </div>

      <div className="notes-grid">
        {loading ? (
          <p>Loading...</p>
        ) : notes.length === 0 ? (
          <div className="empty-state">No notes found.</div>
        ) : (
          notes.map((note) => (
            <div key={note.id} className="note-card">
              <h3>{note.title}</h3>
              <p>{note.content}</p>
              <div className="note-actions">
                <button 
                  onClick={() => handleDelete(note.id)} 
                  className="btn-icon danger"
                  title="Move to Trash"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Home;
