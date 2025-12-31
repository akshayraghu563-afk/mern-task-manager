import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './components/Login';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    setToken(null);
  };

  return (
    <Router>
      <div className="App">
        <nav style={{ padding: '10px', background: '#eee', marginBottom: '20px' }}>
          {token ? (
            <>
              <Link to="/tasks" style={{ marginRight: '10px' }}>My Tasks</Link>
              <Link to="/create-task" style={{ marginRight: '10px' }}>Create Task</Link>
              <button onClick={logout}>Logout</button>
            </>
          ) : (
             <h3>Task Management System</h3>
          )}
        </nav>

        <Routes>
          <Route path="/" element={token ? <Navigate to="/tasks" /> : <Login setToken={setToken} />} />
          <Route path="/tasks" element={token ? <TaskList token={token} /> : <Navigate to="/" />} />
          <Route path="/create-task" element={token ? <TaskForm token={token} /> : <Navigate to="/" />} />
          <Route path="/edit-task/:id" element={token ? <TaskForm token={token} /> : <Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;