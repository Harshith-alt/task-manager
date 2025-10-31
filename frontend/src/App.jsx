// frontend/src/App.jsx
import { useState, useEffect, useCallback } from 'react';
import './App.css';

const API_URL = 'http://localhost:3001';

// --- Components ---

function TaskForm({ onTaskAdded }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('Medium');
    const [dueDate, setDueDate] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !dueDate) {
            alert('Title and Due Date are required.');
            return;
        }

        const newTask = { title, description, priority, due_date: dueDate };

        const response = await fetch(`${API_URL}/tasks`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTask),
        });

        if (response.ok) {
            const addedTask = await response.json();
            onTaskAdded(addedTask);
            setTitle('');
            setDescription('');
            setPriority('Medium');
            setDueDate('');
        } else {
            alert('Failed to add task.');
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="task-form">
            <h2>Add New Task</h2>
            <input type="text" placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} required />
            <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} />
            <select value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
            </select>
            <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} required />
            <button type="submit">Add Task</button>
        </form>
    );
}

function TaskList({ tasks, onTaskUpdated }) {
    const handleStatusChange = async (id, newStatus) => {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus }),
        });
        if (response.ok) {
            onTaskUpdated();
        } else {
            alert('Failed to update task status.');
        }
    };

    return (
        <div className="task-list">
            {tasks.map(task => (
                <div key={task.id} className="task-card">
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <div className="details">
                        <span>Priority: {task.priority}</span>
                        <span>Due: {task.due_date}</span>
                    </div>
                    <div className="actions">
                         <select value={task.status} onChange={(e) => handleStatusChange(task.id, e.target.value)}>
                            <option value="Open">Open</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Done">Done</option>
                        </select>
                    </div>
                </div>
            ))}
        </div>
    );
}

function InsightsPanel({ insights }) {
    // This component no longer needs a null check, as insights will always be an object.
    return (
        <aside className="insights-panel">
            <h2>Smart Insights</h2>
            <p dangerouslySetInnerHTML={{ __html: insights.summary }} />
        </aside>
    );
}


// --- Main App Component ---

function App() {
    const [tasks, setTasks] = useState([]);
    // *** THIS IS THE CHANGE ***
    // Initialize with a default object instead of null.
    const [insights, setInsights] = useState({ summary: "Loading smart insights..." });
    const [filters, setFilters] = useState({ status: '', priority: '', sort: 'desc' });

    const fetchTasks = useCallback(async () => {
        const query = new URLSearchParams(filters).toString();
        try {
            const response = await fetch(`${API_URL}/tasks?${query}`);
            const data = await response.json();
            setTasks(data);
        } catch (error) {
            console.error("Failed to fetch tasks:", error);
            // Optionally set tasks to an empty array on error
            setTasks([]);
        }
    }, [filters]);

    const fetchInsights = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/insights`);
            const data = await response.json();
            setInsights(data);
        } catch (error) {
            console.error("Failed to fetch insights:", error);
            // On error, set a user-friendly message
            setInsights({ summary: "Could not load insights. Please check if the server is running." });
        }
    }, []);

    useEffect(() => {
        fetchTasks();
        fetchInsights();
    }, [fetchTasks, fetchInsights]);

    const handleTaskAdded = () => {
        fetchTasks();
        fetchInsights();
    };
    
    const handleTaskUpdated = () => {
        fetchTasks();
        fetchInsights();
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="container">
            <main>
                <h1>Task Tracker</h1>
                <TaskForm onTaskAdded={handleTaskAdded} />
                <div className="filters">
                    <label>Filter by Status:</label>
                    <select name="status" value={filters.status} onChange={handleFilterChange}>
                        <option value="">All</option>
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                    </select>
                    <label>Sort by Due Date:</label>
                    <select name="sort" value={filters.sort} onChange={handleFilterChange}>
                        <option value="desc">Newest First</option>
                        <option value="asc">Oldest First</option>
                    </select>
                </div>
                <TaskList tasks={tasks} onTaskUpdated={handleTaskUpdated} />
            </main>
            <InsightsPanel insights={insights} />
        </div>
    );
}

export default App;
