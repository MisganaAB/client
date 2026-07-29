export default function StatCard({ statTitle, count }) {
  return (
    <div className="stat">
      <p className="stat-title">{statTitle}</p>
      <h3 className="count">{count}</h3>
    </div>
  );
}
