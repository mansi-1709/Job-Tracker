import { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

const ConfirmDeleteModal = ({ application, onCancel, onConfirm, deleting }) => {
  useEffect(() => {
    if (!application) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        onCancel();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [application, deleting, onCancel]);

  if (!application) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onCancel();
      }}
    >
      <div className="modal-panel modal-sm">
        <div className="delete-modal-content">
          <div className="delete-icon-wrap" aria-hidden="true">
            <AlertTriangle size={24} />
          </div>
          <h2 id="delete-modal-title" className="modal-title">
            Delete Application?
          </h2>
          <p className="delete-modal-text">
            Are you sure you want to delete your application for{' '}
            <strong>{application.role}</strong> at{' '}
            <strong>{application.company}</strong>? This action cannot be undone.
          </p>
          <div className="modal-footer modal-footer-center">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancel}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={onConfirm}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
