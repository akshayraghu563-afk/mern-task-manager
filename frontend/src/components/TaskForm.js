import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router-dom';

function TaskForm({ token }) {
  const [task, setTask] = useState({ title: '', description: '', dueDate: '', priority: 'Medium', assignedTo: '' });
  const [users, setUsers] = useState([]);
  const { id } = useParams(); // If ID exists, we are editing
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch users for assignment dropdown
    axios.get('http://localhost:5000/api/users', { headers: { Authorization: token } })
      .then(res => setUsers(res.data));

    if (id) {
      // If editing, fetch existing task details [cite: 13]
      // (Using the list endpoint to find it for simplicity, or implement a specific get-one endpoint)
      axios.get(`http://localhost:5000/api/tasks`, { headers: { Authorization: token } })
        .then(res => {
           const found = res.data.tasks.find(t => t._id === id);
           if(found) setTask({ ...found, dueDate: found.dueDate.split('T')[0] });
        });
    }
  }, [id, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const config = { headers: { Authorization: token } };
    try {
      if (id) {
        await axios.put(`http://localhost:5000/api/tasks/${id}`, task, config); // Edit [cite: 14]
      } else {
        await axios.post('http://localhost:5000/api/tasks', task, config); // Create [cite: 10]
      }
      navigate('/tasks');
    } catch (err) { alert('Error saving task'); }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '20px auto' }}>
      <h2>{id ? 'Edit Task' : 'Create New Task'}</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '10px' }}>
          <label>Title:</label>
          <input type="text" value={task.title} onChange={e => setTask({...task, title: e.target.value})} required style={{width:'100%'}}/>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Description:</label>
          <textarea value={task.description} onChange={e => setTask({...task, description: e.target.value})} style={{width:'100%'}}/>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Due Date:</label>
          <input type="date" value={task.dueDate} onChange={e => setTask({...task, dueDate: e.target.value})} required style={{width:'100%'}}/>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Priority:</label>
          <select value={task.priority} onChange={e => setTask({...task, priority: e.target.value})} style={{width:'100%'}}>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Assign To (User):</label>
          <select value={task.assignedTo} onChange={e => setTask({...task, assignedTo: e.target.value})} style={{width:'100%'}}>
             <option value="">-- Self --</option>
             {users.map(u => <option key={u._id} value={u._id}>{u.username}</option>)}
          </select>
        </div>
        <button type="submit">Save Task</button>
      </form>
    </div>
  );
}

export default TaskForm;