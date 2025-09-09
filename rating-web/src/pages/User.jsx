import React, {useEffect,useState} from 'react';
import API from '../api';

export default function User(){
  const [q,setQ]=useState({qName:'', qAddress:'', dir:'asc'});
  const [list,setList]=useState([]);
  const [form,setForm]=useState({store_id:'', rating:3});
  const [pwd,setPwd]=useState({oldPassword:'', newPassword:''});

  const load=async()=>{
    const {data}=await API.get('/user/stores',{params:{qName:q.qName, qAddress:q.qAddress, dir:q.dir}});
    setList(data);
  };
  useEffect(()=>{ load(); },[]);
  useEffect(()=>{ load(); },[q]);

  const submit=async()=>{
    await API.post('/user/rate',{store_id:Number(form.store_id), rating:Number(form.rating)});
    setForm({store_id:'', rating:3});
    load();
  };

  const changePwd=async()=>{
    await API.post('/user/change-password', pwd);
    alert('Password updated');
    setPwd({oldPassword:'', newPassword:''});
  };

  return (
    <div style={{padding:16}}>
      <h3>Stores</h3>
      <div style={{display:'flex', gap:8}}>
        <input placeholder="Search Name" value={q.qName} onChange={e=>setQ({...q,qName:e.target.value})}/>
        <input placeholder="Search Address" value={q.qAddress} onChange={e=>setQ({...q,qAddress:e.target.value})}/>
        <select value={q.dir} onChange={e=>setQ({...q,dir:e.target.value})}>
          <option value="asc">asc</option>
          <option value="desc">desc</option>
        </select>
      </div>

      <table border="1" cellPadding="6" style={{marginTop:8, width:'100%'}}>
        <thead>
          <tr><th>Name</th><th>Address</th><th>Overall</th><th>My Rating</th></tr>
        </thead>
        <tbody>
          {list.map(s=>(
            <tr key={s.id}>
              <td>{s.name}</td><td>{s.address}</td><td>{s.avg_rating}</td><td>{s.my_rating??'-'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 style={{marginTop:24}}>Submit/Modify Rating</h3>
      <div style={{display:'flex', gap:8}}>
        <select value={form.store_id} onChange={e=>setForm({...form,store_id:e.target.value})}>
          <option value="">Select Store</option>
          {list.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}>
          {[1,2,3,4,5].map(n=><option key={n} value={n}>{n}</option>)}
        </select>
        <button onClick={submit}>Save Rating</button>
      </div>

      <h3 style={{marginTop:24}}>Change Password</h3>
      <div style={{display:'grid', gap:8, maxWidth:360}}>
        <input placeholder="Old Password" type="password" value={pwd.oldPassword} onChange={e=>setPwd({...pwd,oldPassword:e.target.value})}/>
        <input placeholder="New Password (8-16, uppercase+special)" type="password" value={pwd.newPassword} onChange={e=>setPwd({...pwd,newPassword:e.target.value})}/>
        <button onClick={changePwd}>Update</button>
      </div>
    </div>
  );
}
