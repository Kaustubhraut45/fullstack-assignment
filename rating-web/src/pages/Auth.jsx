import React, {useState} from 'react';
import API from '../api';

export default function Auth(){
  const [login, setLogin] = useState({email:'', password:''});
  const [signup, setSignup] = useState({name:'', email:'', address:'', password:''});
  const [mode, setMode] = useState('login');

  const doLogin = async ()=>{
    try{
      const {data} = await API.post('/auth/login', login);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.role);
      localStorage.setItem('name', data.name);
      if(data.role==='ADMIN') location.href='/admin';
      else if(data.role==='OWNER') location.href='/owner';
      else location.href='/user';
    }catch(e){ alert(e?.response?.data?.message || 'Login error'); }
  };

  const doSignup = async ()=>{
    try{
      await API.post('/auth/signup', signup);
      alert('Signup OK, now login.');
      setMode('login');
    }catch(e){
      alert(e?.response?.data?.message || 'Signup error');
    }
  };

  return (
    <div style={{maxWidth:480, margin:'40px auto'}}>
      <div style={{display:'flex', gap:8, marginBottom:12}}>
        <button onClick={()=>setMode('login')} disabled={mode==='login'}>Login</button>
        <button onClick={()=>setMode('signup')} disabled={mode==='signup'}>Signup (Normal User)</button>
      </div>

      {mode==='login' && (
        <div style={{display:'grid', gap:8}}>
          <input placeholder="Email" value={login.email} onChange={e=>setLogin({...login,email:e.target.value})}/>
          <input placeholder="Password" type="password" value={login.password} onChange={e=>setLogin({...login,password:e.target.value})}/>
          <button onClick={doLogin}>Login</button>
        </div>
      )}

      {mode==='signup' && (
        <div style={{display:'grid', gap:8}}>
          <input placeholder="Name (20-60 chars)" value={signup.name} onChange={e=>setSignup({...signup,name:e.target.value})}/>
          <input placeholder="Email" value={signup.email} onChange={e=>setSignup({...signup,email:e.target.value})}/>
          <input placeholder="Address (max 400)" value={signup.address} onChange={e=>setSignup({...signup,address:e.target.value})}/>
          <input placeholder="Password (8-16, 1 uppercase, 1 special)" type="password" value={signup.password} onChange={e=>setSignup({...signup,password:e.target.value})}/>
          <button onClick={doSignup}>Signup</button>
        </div>
      )}
    </div>
  );
}
