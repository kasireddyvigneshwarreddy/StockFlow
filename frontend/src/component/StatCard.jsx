
function StatCard({ title, value, change, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <div className={`stat-icon ${color}`}>
          <Icon size={21} />
        </div>

        <span className="trend positive">
          {change}
        </span>
      </div>

      <p>{title}</p>
      <h2>{value}</h2>
      <span className="stat-note">Compared to last month</span>
    </div>
  );
}

export default StatCard;
