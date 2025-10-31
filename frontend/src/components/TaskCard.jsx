export default function TaskCard({ task }) {
  return (
    <div className="bg-white shadow rounded p-4">
      <h3 className="font-semibold text-lg">{task.title}</h3>
      <p className="text-gray-600">{task.description}</p>
    </div>
  );
}
