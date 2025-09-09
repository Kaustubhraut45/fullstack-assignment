import React, {useEffect,useState} from 'react';
import API from '../api';

export default function Owner(){
  const [data,setData]=useState({store:null, avg:0, total:0, users:[]});
  const [pwd,setPwd]=useState({oldPassword:'', newPassword:''});

  const load=async()=>{
    const {data}=await API.get('/owner/dashboard');
    setData(data);
  };
  useEffect(()=>{ load(); },[]);

  const changePwd=async()=>{
    await API.post('/owner/change-password', pwd);
    alert('Password updated');
    setPwd({oldPassword:'', newPassword:''});
  };

  return (
    <div style={{padding:16}}>
      <h3>My Store</h3>
      <div>Store: {data.store || '-'}</div>
      <div>Average Rating: {data.avg}</div>
      <div>Total Ratings: {data.total}</div>

      <h3 style={{marginTop:24}}>Users who rated</h3>
      <table border="1" cellPadding="6" style={{width:'100%'}}>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Rating</th><th>When</th></tr>
        </thead>
        <tbody>
          {data.users.map((u,i)=>(
            <tr key={i}><td>{u.name}</td><td>{u.email}</td><td>{u.rating}</td><td>{new Date(u.updated_at).toLocaleString()}</td></tr>
          ))}
        </tbody>
      </table>

      <h3 style={{marginTop:24}}>Change Password</h3>
      <div style={{display:'grid', gap:8, maxWidth:360}}>
        <input placeholder="Old Password" type="password" value={pwd.oldPassword} onChange={e=>setPwd({...pwd,oldPassword:e.target.value})}/>
        <input placeholder="New Password (8-16, uppercase+special)" type="password" value={pwd.newPassword} onChange={e=>setPwd({...pwd,newPassword:e.target.value})}/>
        <button onClick={changePwd}>Update</button>
      </div>
    </div>
  );
}
