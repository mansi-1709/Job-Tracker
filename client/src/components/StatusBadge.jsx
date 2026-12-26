const STATUS_CLASS_MAP = {
  Applied: 'status-applied',
  Assessment: 'status-assessment',
  Interview: 'status-interview',
  Selected: 'status-selected',
  Rejected: 'status-rejected',
};

const StatusBadge = ({ status }) => {
  const statusClass = STATUS_CLASS_MAP[status] || 'status-applied';
  return (
    <span className={`status-badge ${statusClass}`}>
      <span className="status-dot" aria-hidden="true" />
      {status}
    </span>
  );
};

export default StatusBadge;
