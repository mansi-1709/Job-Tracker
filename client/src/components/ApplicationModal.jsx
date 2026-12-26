import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { APPLICATION_STATUSES, isSafeHttpUrl, toDateInputValue } from '../utils/constants';

const EMPTY_FORM = {
  company: '',
  role: '',
  status: 'Applied',
  applicationDate: toDateInputValue(),
  location: '',
  jobLink: '',
  description: '',
  notes: '',
};

const ApplicationModal = ({ isOpen, initialData, onClose, onSubmit, submitting }) => {
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const isEditing = Boolean(initialData?._id);

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setFormData({
        company: initialData.company || '',
        role: initialData.role || '',
        status: initialData.status || 'Applied',
        applicationDate: toDateInputValue(initialData.applicationDate),
        location: initialData.location || '',
        jobLink: initialData.jobLink || '',
        description: initialData.description || '',
        notes: initialData.notes || '',
      });
    } else {
      setFormData({
        ...EMPTY_FORM,
        applicationDate: toDateInputValue(),
      });
    }
    setErrors({});
    setServerError('');
  }, [isOpen, initialData]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.company.trim()) {
      nextErrors.company = 'Company name is required.';
    }
    if (!formData.role.trim()) {
      nextErrors.role = 'Job role is required.';
    }
    if (!formData.applicationDate) {
      nextErrors.applicationDate = 'Application date is required.';
    }
    if (formData.jobLink.trim() && !isSafeHttpUrl(formData.jobLink.trim())) {
      nextErrors.jobLink = 'Enter a valid URL starting with http:// or https://';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      company: formData.company.trim(),
      role: formData.role.trim(),
      status: formData.status,
      applicationDate: formData.applicationDate,
      location: formData.location.trim(),
      jobLink: formData.jobLink.trim(),
      description: formData.description.trim(),
      notes: formData.notes.trim(),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setServerError(
        err?.response?.data?.message || err?.message || 'Could not save application.'
      );
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="application-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h2 id="application-modal-title" className="modal-title">
              {isEditing ? 'Edit Application' : 'Add New Application'}
            </h2>
            <p className="modal-subtitle">
              {isEditing
                ? 'Update the status or details for this job application.'
                : 'Track a new role you have applied for.'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <div className="alert alert-error" role="alert">
              {serverError}
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="company" className="form-label">
                Company Name <span className="required">*</span>
              </label>
              <input
                id="company"
                name="company"
                type="text"
                className={`form-input ${errors.company ? 'input-error' : ''}`}
                placeholder="e.g. Acme Technologies"
                value={formData.company}
                onChange={handleChange}
                maxLength={120}
                autoFocus
              />
              {errors.company && <span className="field-error">{errors.company}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="role" className="form-label">
                Job Role <span className="required">*</span>
              </label>
              <input
                id="role"
                name="role"
                type="text"
                className={`form-input ${errors.role ? 'input-error' : ''}`}
                placeholder="e.g. Software Developer Intern"
                value={formData.role}
                onChange={handleChange}
                maxLength={120}
              />
              {errors.role && <span className="field-error">{errors.role}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="status" className="form-label">
                Status <span className="required">*</span>
              </label>
              <select
                id="status"
                name="status"
                className="form-input"
                value={formData.status}
                onChange={handleChange}
              >
                {APPLICATION_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="applicationDate" className="form-label">
                Application Date <span className="required">*</span>
              </label>
              <input
                id="applicationDate"
                name="applicationDate"
                type="date"
                className={`form-input ${errors.applicationDate ? 'input-error' : ''}`}
                value={formData.applicationDate}
                onChange={handleChange}
              />
              {errors.applicationDate && (
                <span className="field-error">{errors.applicationDate}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="location" className="form-label">
                Job Location
              </label>
              <input
                id="location"
                name="location"
                type="text"
                className="form-input"
                placeholder="e.g. Bengaluru / Remote"
                value={formData.location}
                onChange={handleChange}
                maxLength={120}
              />
            </div>

            <div className="form-group">
              <label htmlFor="jobLink" className="form-label">
                Job Link
              </label>
              <input
                id="jobLink"
                name="jobLink"
                type="url"
                className={`form-input ${errors.jobLink ? 'input-error' : ''}`}
                placeholder="https://company.com/careers/role"
                value={formData.jobLink}
                onChange={handleChange}
                maxLength={500}
              />
              {errors.jobLink && <span className="field-error">{errors.jobLink}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description" className="form-label">
              Job Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              className="form-input form-textarea"
              placeholder="Key responsibilities, tech stack, or requirements (optional)"
              value={formData.description}
              onChange={handleChange}
              maxLength={3000}
            />
          </div>

          <div className="form-group">
            <label htmlFor="notes" className="form-label">
              Notes
            </label>
            <textarea
              id="notes"
              name="notes"
              rows={2}
              className="form-input form-textarea"
              placeholder="Referral contact, assessment deadline, interview feedback (optional)"
              value={formData.notes}
              onChange={handleChange}
              maxLength={2000}
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting
                ? 'Saving...'
                : isEditing
                  ? 'Save Changes'
                  : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplicationModal;
