import React, { useEffect, useState } from 'react';
import { getAllSessions, updateSession, deleteSession, getSubjects } from '../../utils/storage';

/**
 * SessionDetail – modal that shows a single study session.
 * Props:
 *   - sessionId: string – the id of the session to display.
 *   - onClose: () => void – callback to close the modal.
 */
const SessionDetail = ({ sessionId, onClose }) => {
  const [session, setSession] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [editMode, setEditMode] = useState(false);
  const [notes, setNotes] = useState('');

  // Load session & subjects on mount / when sessionId changes
  useEffect(() => {
    const sessions = getAllSessions();
    const found = sessions.find(s => s.id === sessionId);
    setSession(found || null);
    setNotes(found?.notes || '');
    setSubjects(getSubjects());
  }, [sessionId]);

  if (!session) {
    return null; // nothing to show if session not found
  }

  const subjectInfo = subjects.find(s => s.id === session.subjectId) || { name: session.subject, color: '#6b7280' };

  const formatDateTime = iso => {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  };

  const formatDuration = hrs => {
    const totalMinutes = Math.round(hrs * 60);
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h}h ${m.toString().padStart(2, '0')}m`;
  };

  const handleSave = () => {
    updateSession(session.id, { notes });
    setEditMode(false);
    // Refresh session data
    const refreshed = getAllSessions().find(s => s.id === session.id);
    setSession(refreshed);
  };

  const handleDelete = () => {
    // eslint-disable-next-line no-restricted-globals
    if (confirm('Delete this session? This action cannot be undone.')) {
      deleteSession(session.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-500 hover:text-gray-800"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Header – Subject */}
        <h2 className="text-2xl font-semibold mb-2" style={{ color: subjectInfo.color }}>
          {subjectInfo.name}
        </h2>

        {/* Meta information */}
        <p className="text-gray-600 mb-1">
          <strong>Date:</strong> {formatDateTime(session.timestamp)}
        </p>
        <p className="text-gray-600 mb-3">
          <strong>Duration:</strong> {formatDuration(session.duration)}
        </p>

        {/* Notes */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
          {editMode ? (
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              maxLength={500}
              className="w-full border border-gray-300 rounded p-2 h-32 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          ) : (
            <p className="whitespace-pre-wrap bg-gray-50 p-2 rounded border border-gray-200 min-h-[4rem]">
              {session.notes || 'No notes added.'}
            </p>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex justify-end space-x-2">
          {editMode ? (
            <>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Save
              </button>
              <button
                onClick={() => setEditMode(false)}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setEditMode(true)}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Edit Notes
            </button>
          )}
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default SessionDetail;
