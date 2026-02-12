import { useState } from 'react';

export default function DeleteConfirmation({ employeeName, onConfirm, onCancel }) {
  const [deleting, setDeleting] = useState(false);

  const handleConfirm = async () => {
    setDeleting(true);
    try {
      await onConfirm();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="modal-body">
        <p>Are you sure you want to delete <strong>{employeeName}</strong>?</p>
        <p className="text-muted">
          This action cannot be undone. All attendance records will also be deleted.
        </p>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={handleConfirm}
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </>
  );
}
