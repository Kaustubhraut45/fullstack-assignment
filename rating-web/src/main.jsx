import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import './index.css';
import Auth from './pages/Auth.jsx';
import Admin from './pages/Admin.jsx';
import User from './pages/User.jsx';
import Owner from './pages/Owner.jsx';

function App(){
  const role = localStorage.getItem('role');
  const name = localStorage.getItem('name');
  return (
    <BrowserRouter>
      <div style={{padding:'12px',display:'flex',gap:12, borderBottom:'1px solid #ddd'}}>
        <Link to="/">Home</Link>
        <Link to="/auth">Login/Signup</Link>
        {role==='ADMIN' && <Link to="/admin">Admin</Link>}
        {role==='USER' && <Link to="/user">User</Link>}
        {role==='OWNER' && <Link to="/owner">Owner</Link>}
        {role && <button onClick={()=>{localStorage.clear(); location.href='/'}}>Logout</button>}
        <div style={{marginLeft:'auto'}}>{name?`Hi, ${name}`:''}</div>
      </div>
      <Routes>
        <Route path="/" element={<Navigate to="/auth" />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/admin" element={role==='ADMIN'?<Admin />:<Navigate to="/auth" />} />
        <Route path="/user" element={role==='USER'?<User />:<Navigate to="/auth" />} />
        <Route path="/owner" element={role==='OWNER'?<Owner />:<Navigate to="/auth" />} />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
