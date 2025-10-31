import TaskCard from "./TaskCard";

export default function TaskList({ tasks }) {
  if (!tasks.length) return <p>No tasks yet.</p>;
  return (
    <div className="grid gap-3">
      {tasks.map((t) => (
        <TaskCard key={t._id || t.id} task={t} />
      ))}
    </div>
  );
}
