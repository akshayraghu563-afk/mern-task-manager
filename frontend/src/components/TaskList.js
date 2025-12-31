import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

function TaskList({ token }) {
  const [tasks, setTasks] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/tasks?page=${page}&limit=5`, {
        headers: { Authorization: token }
      });
      setTasks(res.data.tasks);
      setTotalPages(res.data.totalPages);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchTasks(); }, [page]);

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this task?")) { // Confirmation Dialog [cite: 15]
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, { headers: { Authorization: token } });
      fetchTasks();
    }
  };

  const handleStatusChange = async (task) => {
    const newStatus = task.status === 'pending' ? 'completed' : 'pending';
    await axios.put(`http://localhost:5000/api/tasks/${task._id}`, { status: newStatus }, { headers: { Authorization: token } });
    fetchTasks();
  };

  // Color coding for priorities 
  const getPriorityColor = (p) => {
    if (p === 'High') return '#ffcccc'; // Red-ish
    if (p === 'Medium') return '#ffffcc'; // Yellow-ish
    return '#ccffcc'; // Green-ish
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Your Tasks</h2>
      {tasks.map(task => (
        <div key={task._id} style={{
          border: '1px solid #ccc',
          padding: '10px',
          margin: '10px 0',
          backgroundColor: getPriorityColor(task.priority) // Visual Representation
        }}>
          <h3>{task.title} <small>({task.status})</small></h3>
          <p>Due: {new Date(task.dueDate).toLocaleDateString()}</p>
          <p>Priority: <b>{task.priority}</b></p>
          
          <button onClick={() => handleStatusChange(task)}>
            Mark as {task.status === 'pending' ? 'Completed' : 'Pending'}
          </button>
          
          <Link to={`/edit-task/${task._id}`}>
            <button style={{ marginLeft: '10px' }}>Edit</button>
          </Link>
          
          <button onClick={() => handleDelete(task._id)} style={{ marginLeft: '10px', color: 'red' }}>
            Delete
          </button>
        </div>
      ))}

      {/* Pagination Controls  */}
      <div style={{ marginTop: '20px' }}>
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>Prev</button>
        <span style={{ margin: '0 10px' }}>Page {page} of {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </div>
  );
}

export default TaskList;