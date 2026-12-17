const summaryItems = [
  { key: "total", label: "Total tasks", style: "summary-total", marker: "T" },
  { key: "pending", label: "Pending", style: "summary-pending", marker: "P" },
  {
    key: "in-progress",
    label: "In progress",
    style: "summary-progress",
    marker: "↗",
  },
  {
    key: "completed",
    label: "Completed",
    style: "summary-completed",
    marker: "✓",
  },
];

export default function DashboardSummary({ tasks }) {
  const counts = tasks.reduce(
    (summary, task) => {
      summary.total += 1;
      if (Object.hasOwn(summary, task.status)) {
        summary[task.status] += 1;
      }
      return summary;
    },
    { total: 0, pending: 0, "in-progress": 0, completed: 0 },
  );

  return (
    <section className="summary-grid" aria-label="Task summary">
      {summaryItems.map((item) => (
        <article className="summary-card" key={item.key}>
          <span className={`summary-marker ${item.style}`} aria-hidden="true">
            {item.marker}
          </span>
          <div>
            <p>{item.label}</p>
            <strong>{counts[item.key]}</strong>
          </div>
        </article>
      ))}
    </section>
  );
}
