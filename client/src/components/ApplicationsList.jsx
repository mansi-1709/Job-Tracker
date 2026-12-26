import {
  Briefcase,
  Calendar,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatDate, isSafeHttpUrl } from '../utils/constants';

const ApplicationsList = ({
  applications,
  loading,
  hasActiveFilters,
  onClearFilters,
  onAdd,
  onEdit,
  onDelete,
}) => {
  if (loading) {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <div className="spinner" />
        <p className="state-text">Loading applications...</p>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="state-box empty-state">
        <div className="empty-icon" aria-hidden="true">
          <Briefcase size={28} />
        </div>
        <h3 className="empty-title">
          {hasActiveFilters ? 'No matching applications found' : 'No job applications yet'}
        </h3>
        <p className="empty-description">
          {hasActiveFilters
            ? 'Try adjusting your search query or status filter to see more results.'
            : 'Start tracking your job hunt by adding your first application.'}
        </p>
        {hasActiveFilters ? (
          <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
            Clear Filters
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={onAdd}>
            <Plus size={18} />
            <span>Add Your First Application</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {/* Desktop table view */}
      <div className="table-wrap desktop-table">
        <table className="data-table">
          <thead>
            <tr>
              <th>Company & Role</th>
              <th>Status</th>
              <th>Applied Date</th>
              <th>Location</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app._id}>
                <td>
                  <div className="company-cell">
                    <div className="company-name">{app.company}</div>
                    <div className="role-name">{app.role}</div>
                  </div>
                </td>
                <td>
                  <StatusBadge status={app.status} />
                </td>
                <td className="muted-cell">{formatDate(app.applicationDate)}</td>
                <td className="muted-cell">{app.location || '—'}</td>
                <td>
                  <div className="row-actions">
                    {isSafeHttpUrl(app.jobLink) && (
                      <a
                        href={app.jobLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-btn"
                        title="Open job link"
                        aria-label={`Open job posting for ${app.role} at ${app.company}`}
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                    <button
                      type="button"
                      className="action-btn"
                      onClick={() => onEdit(app)}
                      title="Edit application"
                      aria-label={`Edit ${app.role} at ${app.company}`}
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn-danger"
                      onClick={() => onDelete(app)}
                      title="Delete application"
                      aria-label={`Delete ${app.role} at ${app.company}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card view */}
      <div className="mobile-cards">
        {applications.map((app) => (
          <article key={app._id} className="app-card">
            <div className="app-card-top">
              <div>
                <h3 className="company-name">{app.company}</h3>
                <p className="role-name">{app.role}</p>
              </div>
              <StatusBadge status={app.status} />
            </div>

            <div className="app-card-meta">
              <span className="meta-item">
                <Calendar size={14} aria-hidden="true" />
                {formatDate(app.applicationDate)}
              </span>
              {app.location && (
                <span className="meta-item">
                  <MapPin size={14} aria-hidden="true" />
                  {app.location}
                </span>
              )}
            </div>

            {app.notes && <p className="app-card-notes">{app.notes}</p>}

            <div className="app-card-actions">
              {isSafeHttpUrl(app.jobLink) && (
                <a
                  href={app.jobLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                >
                  <ExternalLink size={14} />
                  <span>Job Link</span>
                </a>
              )}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onEdit(app)}
              >
                <Pencil size={14} />
                <span>Edit</span>
              </button>
              <button
                type="button"
                className="btn btn-danger-outline btn-sm"
                onClick={() => onDelete(app)}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
};

export default ApplicationsList;
