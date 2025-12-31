import React, { useState } from 'react';
import axios from 'axios';

function Login({ setToken }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isRegister ? 'register' : 'login';
    try {
      const res = await axios.post(`http://localhost:5000/api/${endpoint}`, { username, password });
      if (!isRegister) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('userId', res.data.userId);
        setToken(res.data.token);
      } else {
        alert("Registration successful! Please login.");
        setIsRegister(false);
      }
    } catch (err) {
      alert("Error: " + (err.response?.data || err.message));
    }
  };

  return (
    <div style={{ maxWidth: '300px', margin: 'auto' }}>
      <h2>{isRegister ? "Register" : "Login"}</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required style={{display:'block', width:'100%', marginBottom:'10px'}}/>
        <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{display:'block', width:'100%', marginBottom:'10px'}}/>
        <button type="submit">{isRegister ? "Register" : "Login"}</button>
      </form>
      <p onClick={() => setIsRegister(!isRegister)} style={{cursor:'pointer', color:'blue'}}>
        {isRegister ? "Already have an account? Login" : "New user? Register"}
      </p>
    </div>
  );
}

export default Login;