export default function StatCard({ statTitle, count }) {
  const handleBirr = () => {
    const secondPart = statTitle.split(" ")[1].toLowerCase();
    console.log(secondPart);
    if (secondPart === "revenue") {
      return true;
    }
  };
  return (
    <div className="stat">
      <p className="stat-title">{statTitle}</p>
      <h4 className="count">
        {count} <span>{handleBirr() ? "Br" : ""}</span>
      </h4>
    </div>
  );
}
