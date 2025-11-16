import { useEffect, useState } from 'react'
import './App.css'

// Single note card
function NoteItem({ note, onEdit, onDelete }) {
  return (
    <div className="note-card">
      <p className="note-text">{note.text}</p>
      <div className="note-actions">
        <button className="btn btn-secondary" onClick={() => onEdit(note)}>
          Edit
        </button>
        <button className="btn btn-danger" onClick={() => onDelete(note.id)}>
          Delete
        </button>
      </div>
      <span className="note-date">
        {new Date(note.updatedAt).toLocaleString()}
      </span>
    </div>
  )
}

// List of all notes
function NoteList({ notes, onEdit, onDelete }) {
  if (notes.length === 0) {
    return <p className="empty-state">No notes yet. Start by adding one!</p>
  }

  return (
    <div className="notes-grid">
      {notes.map((note) => (
        <NoteItem
          key={note.id}
          note={note}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}

// Form to add or edit a note
function AddNote({ currentText, onChange, onSubmit, isEditing }) {
  return (
    <form
      className="note-form"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <textarea
        className="note-input"
        value={currentText}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Write your note here..."
        rows={4}
      />
      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={currentText.trim().length === 0}
        >
          {isEditing ? 'Save Changes' : 'Add Note'}
        </button>
      </div>
    </form>
  )
}

function App() {
  const [notes, setNotes] = useState(() => {
    // Initialize once from localStorage (no effect needed)
    const stored = localStorage.getItem('notes-app-data')
    if (!stored) return []

    try {
      const parsed = JSON.parse(stored)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  })
  const [currentText, setCurrentText] = useState('')
  const [editingId, setEditingId] = useState(null)

  // Persist notes to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('notes-app-data', JSON.stringify(notes))
  }, [notes])

  const handleAddOrUpdate = () => {
    const trimmed = currentText.trim()
    if (!trimmed) return // prevent empty notes

    if (editingId) {
      // Update existing note
      setNotes((prev) =>
        prev.map((note) =>
          note.id === editingId
            ? { ...note, text: trimmed, updatedAt: Date.now() }
            : note,
        ),
      )
      setEditingId(null)
      setCurrentText('')
    } else {
      // Add new note
      const newNote = {
        id: crypto.randomUUID(),
        text: trimmed,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      setNotes((prev) => [newNote, ...prev])
      setCurrentText('')
    }
  }

  const handleEdit = (note) => {
    setEditingId(note.id)
    setCurrentText(note.text)
  }

  const handleDelete = (id) => {
    setNotes((prev) => prev.filter((note) => note.id !== id))

    // If we delete the note we are currently editing, reset the form
    if (id === editingId) {
      setEditingId(null)
      setCurrentText('')
    }
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Simple Notes</h1>
        <p className="subtitle">Add, edit, delete, and keep your notes locally.</p>
      </header>

      <main>
        <AddNote
          currentText={currentText}
          onChange={setCurrentText}
          onSubmit={handleAddOrUpdate}
          isEditing={Boolean(editingId)}
        />

        <NoteList notes={notes} onEdit={handleEdit} onDelete={handleDelete} />
      </main>
    </div>
  )
}

export default App
