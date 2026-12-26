const StatCard = ({ label, count, icon: Icon, accent, isActive, onClick }) => {
  return (
    <button
      type="button"
      className={`stat-card stat-card-${accent} ${isActive ? 'stat-card-active' : ''}`}
      onClick={onClick}
      title={`Filter applications by ${label}`}
    >
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon stat-icon-${accent}`} aria-hidden="true">
          <Icon size={18} />
        </span>
      </div>
      <div className="stat-value">{count}</div>
    </button>
  );
};

export default StatCard;
