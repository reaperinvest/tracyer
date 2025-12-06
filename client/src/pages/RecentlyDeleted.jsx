import { useState, useEffect } from 'react';
import { getDeletedNotes, restoreNote, permanentDeleteNote } from '../services/api';
import { Trash2, RefreshCw, AlertTriangle } from 'lucide-react';

function RecentlyDeleted() {
  const [deletedNotes, setDeletedNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeletedNotes();
  }, []);

  const fetchDeletedNotes = async () => {
    try {
      const result = await getDeletedNotes();
      setDeletedNotes(result.data);
    } catch (error) {
      console.error('Error fetching deleted notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (id) => {
    try {
      await restoreNote(id);
      fetchDeletedNotes(); // Refresh list
    } catch (error) {
      console.error('Error restoring note:', error);
    }
  };

  const handlePermanentDelete = async (id) => {
    if (!window.confirm('Delete Forever? This cannot be undone.')) return;
    try {
      await permanentDeleteNote(id);
      fetchDeletedNotes();
    } catch (error) {
      console.error('Error permanently deleting note:', error);
    }
  };

  return (
    <div className="recently-deleted-page">
      <h2>Recently Deleted Notes</h2>
      
      {loading ? (
        <p>Loading...</p>
      ) : deletedNotes.length === 0 ? (
        <div className="empty-state">
          <Trash2 size={48} style={{ opacity: 0.2, marginBottom: 10 }} />
          <p>No deleted notes</p>
        </div>
      ) : (
        <div className="notes-grid">
          {deletedNotes.map((note) => (
            <div key={note.id} className="note-card deleted">
              <h3>{note.title}</h3>
              <p>{note.content}</p>
              <div className="note-meta">
                Deleted: {new Date(note.deleted_at).toLocaleString()}
              </div>
              <div className="note-actions">
                <button 
                  onClick={() => handleRestore(note.id)} 
                  className="btn-icon"
                  title="Restore"
                >
                  <RefreshCw size={16} /> Restore
                </button>
                <button 
                  onClick={() => handlePermanentDelete(note.id)} 
                  className="btn-icon danger"
                  title="Delete Forever"
                >
                  <AlertTriangle size={16} /> Delete Forever
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RecentlyDeleted;
