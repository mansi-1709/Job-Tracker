import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  Plus,
  Search,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import ApplicationsList from '../components/ApplicationsList';
import ApplicationModal from '../components/ApplicationModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import {
  createApplication,
  deleteApplication,
  fetchApplications,
  fetchApplicationStats,
  updateApplication,
} from '../services/applicationService';
import {
  getErrorMessage,
  SORT_OPTIONS,
  STATUS_OPTIONS,
} from '../utils/constants';

const INITIAL_STATS = {
  total: 0,
  Applied: 0,
  Assessment: 0,
  Interview: 0,
  Selected: 0,
  Rejected: 0,
};

const ApplicationsWorkspace = ({ showStats = true, title, subtitle }) => {
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [deletingApp, setDeletingApp] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search input to avoid unnecessary requests while typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Auto-dismiss success banner
  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => setSuccessMessage(''), 4000);
    return () => clearTimeout(timer);
  }, [successMessage]);

  const loadStats = useCallback(async () => {
    if (!showStats) return;
    const data = await fetchApplicationStats();
    setStats(data.stats || INITIAL_STATS);
  }, [showStats]);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [appsData] = await Promise.all([
        fetchApplications({
          search: debouncedSearch,
          status: statusFilter,
          sort: sortOrder,
        }),
        loadStats(),
      ]);
      setApplications(appsData.applications || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load job applications.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, statusFilter, sortOrder, loadStats]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const openAddModal = () => {
    setEditingApp(null);
    setIsModalOpen(true);
  };

  const openEditModal = (app) => {
    setEditingApp(app);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingApp(null);
  };

  const handleSaveApplication = async (payload) => {
    setSubmitting(true);
    try {
      if (editingApp?._id) {
        await updateApplication(editingApp._id, payload);
        setSuccessMessage(`Updated application for ${payload.company}.`);
      } else {
        await createApplication(payload);
        setSuccessMessage(`Added application for ${payload.company}.`);
      }
      setIsModalOpen(false);
      setEditingApp(null);
      await loadApplications();
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingApp) return;
    setDeleting(true);
    setError('');
    try {
      await deleteApplication(deletingApp._id);
      const removedCompany = deletingApp.company;
      setDeletingApp(null);
      setSuccessMessage(`Deleted application for ${removedCompany}.`);
      await loadApplications();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete application.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setSortOrder('newest');
  };

  const hasActiveFilters = Boolean(searchInput.trim()) || statusFilter !== 'All';

  const statCards = [
    { label: 'Total', filterValue: 'All', count: stats.total, icon: Briefcase, accent: 'indigo' },
    { label: 'Applied', filterValue: 'Applied', count: stats.Applied, icon: Send, accent: 'blue' },
    { label: 'Assessment', filterValue: 'Assessment', count: stats.Assessment, icon: ClipboardCheck, accent: 'amber' },
    { label: 'Interview', filterValue: 'Interview', count: stats.Interview, icon: CalendarClock, accent: 'violet' },
    { label: 'Selected', filterValue: 'Selected', count: stats.Selected, icon: Award, accent: 'green' },
    { label: 'Rejected', filterValue: 'Rejected', count: stats.Rejected, icon: XCircle, accent: 'red' },
  ];

  return (
    <Layout title={title} subtitle={subtitle} onAddClick={openAddModal}>
      {successMessage && (
        <div className="alert alert-success alert-dismissible" role="status">
          <span className="alert-inline-content">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>{successMessage}</span>
          </span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="alert alert-error alert-dismissible" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={loadApplications}
          >
            Retry
          </button>
        </div>
      )}

      {showStats && (
        <section className="stats-grid" aria-label="Application statistics">
          {statCards.map((card) => (
            <StatCard
              key={card.label}
              label={card.label}
              count={card.count}
              icon={card.icon}
              accent={card.accent}
              isActive={statusFilter === card.filterValue}
              onClick={() => setStatusFilter(card.filterValue)}
            />
          ))}
        </section>
      )}

      <section className="panel" aria-label="Job applications list">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">
              {statusFilter === 'All' ? 'All Applications' : `${statusFilter} Applications`}
            </h2>
            <p className="panel-subtitle">
              {loading
                ? 'Syncing with server...'
                : `${applications.length} ${applications.length === 1 ? 'application' : 'applications'} shown`}
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm panel-add-btn" onClick={openAddModal}>
            <Plus size={16} />
            <span>Add Application</span>
          </button>
        </div>

        <div className="toolbar">
          <div className="search-wrap">
            <Search size={17} className="search-icon" aria-hidden="true" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search by company or job role..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search applications by company or role"
            />
            {searchInput && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="filter-controls">
            <div className="select-wrap">
              <Filter size={15} className="select-icon" aria-hidden="true" />
              <select
                className="form-input select-input"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status === 'All' ? 'All Statuses' : status}
                  </option>
                ))}
              </select>
            </div>

            <select
              className="form-input sort-select"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              aria-label="Sort by application date"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleClearFilters}
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <ApplicationsList
          applications={applications}
          loading={loading}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onAdd={openAddModal}
          onEdit={openEditModal}
          onDelete={(app) => setDeletingApp(app)}
        />
      </section>

      <ApplicationModal
        isOpen={isModalOpen}
        initialData={editingApp}
        onClose={closeModal}
        onSubmit={handleSaveApplication}
        submitting={submitting}
      />

      <ConfirmDeleteModal
        application={deletingApp}
        onCancel={() => {
          if (!deleting) setDeletingApp(null);
        }}
        onConfirm={handleConfirmDelete}
        deleting={deleting}
      />
    </Layout>
  );
};

export default ApplicationsWorkspace;
