import React, {useEffect,useState} from 'react';
import API from '../api';

export default function Admin(){
  const [dash,setDash]=useState({users:0,stores:0,ratings:0});
  const [filter,setFilter]=useState({qName:'',qEmail:'',qAddress:'',qRole:''});
  const [sort,setSort]=useState({col:'name',dir:'asc'});
  const [users,setUsers]=useState([]);
  const [stores,setStores]=useState([]);
  const [newUser,setNewUser]=useState({name:'',email:'',address:'',password:'',role:'USER'});
  const [newStore,setNewStore]=useState({name:'',email:'',address:'',owner_user_id:''});
  const [selectedUser, setSelectedUser]=useState(null);

  const loadDash=async()=>{ const {data}=await API.get('/admin/dashboard'); setDash(data); };
  const loadUsers=async()=>{
    const {data}=await API.get('/admin/users',{params:{...filter, sort:sort.col, dir:sort.dir}});
    setUsers(data);
  };
  const loadStores=async()=>{
    const {data}=await API.get('/admin/stores',{params:{sort:'name',dir:'asc'}});
    setStores(data);
  };

  useEffect(()=>{ loadDash(); loadUsers(); loadStores(); },[]);
  useEffect(()=>{ loadUsers(); },[filter,sort]);

  const addUser=async()=>{
    await API.post('/admin/users', newUser);
    setNewUser({name:'',email:'',address:'',password:'',role:'USER'});
    loadUsers(); loadDash();
  };

  const addStore=async()=>{
    const payload={...newStore, owner_user_id: newStore.owner_user_id?Number(newStore.owner_user_id):null};
    await API.post('/admin/stores', payload);
    setNewStore({name:'',email:'',address:'',owner_user_id:''});
    loadStores(); loadDash();
  };

  const viewUser=async(id)=>{
    const {data}=await API.get('/admin/users/'+id);
    setSelectedUser(data);
  };

  return (
    <div style={{padding:16}}>
      <h3>Dashboard</h3>
      <div style={{display:'flex', gap:16}}>
        <div>Users: {dash.users}</div>
        <div>Stores: {dash.stores}</div>
        <div>Ratings: {dash.ratings}</div>
      </div>

      <h3 style={{marginTop:24}}>Add User</h3>
      <div style={{display:'grid', gap:8, maxWidth:480}}>
        <input placeholder="Name (20-60)" value={newUser.name} onChange={e=>setNewUser({...newUser,name:e.target.value})}/>
        <input placeholder="Email" value={newUser.email} onChange={e=>setNewUser({...newUser,email:e.target.value})}/>
        <input placeholder="Address (max 400)" value={newUser.address} onChange={e=>setNewUser({...newUser,address:e.target.value})}/>
        <input placeholder="Password (8-16, 1 uppercase, 1 special)" type="password" value={newUser.password} onChange={e=>setNewUser({...newUser,password:e.target.value})}/>
        <select value={newUser.role} onChange={e=>setNewUser({...newUser,role:e.target.value})}>
          <option>USER</option>
          <option>OWNER</option>
          <option>ADMIN</option>
        </select>
        <button onClick={addUser}>Add User</button>
      </div>

      <h3 style={{marginTop:24}}>Add Store</h3>
      <div style={{display:'grid', gap:8, maxWidth:480}}>
        <input placeholder="Store Name" value={newStore.name} onChange={e=>setNewStore({...newStore,name:e.target.value})}/>
        <input placeholder="Email (optional)" value={newStore.email} onChange={e=>setNewStore({...newStore,email:e.target.value})}/>
        <input placeholder="Address" value={newStore.address} onChange={e=>setNewStore({...newStore,address:e.target.value})}/>
        <input placeholder="Owner User ID (optional)" value={newStore.owner_user_id} onChange={e=>setNewStore({...newStore,owner_user_id:e.target.value})}/>
        <button onClick={addStore}>Add Store</button>
      </div>

      <h3 style={{marginTop:24}}>Users</h3>
      <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
        <input placeholder="Filter Name" value={filter.qName} onChange={e=>setFilter({...filter,qName:e.target.value})}/>
        <input placeholder="Filter Email" value={filter.qEmail} onChange={e=>setFilter({...filter,qEmail:e.target.value})}/>
        <input placeholder="Filter Address" value={filter.qAddress} onChange={e=>setFilter({...filter,qAddress:e.target.value})}/>
        <select value={filter.qRole} onChange={e=>setFilter({...filter,qRole:e.target.value})}>
          <option value="">(any role)</option>
          <option>USER</option>
          <option>OWNER</option>
          <option>ADMIN</option>
        </select>
        <select value={sort.col} onChange={e=>setSort({...sort,col:e.target.value})}>
          <option value="name">name</option>
          <option value="email">email</option>
          <option value="address">address</option>
          <option value="role">role</option>
        </select>
        <select value={sort.dir} onChange={e=>setSort({...sort,dir:e.target.value})}>
          <option value="asc">asc</option>
          <option value="desc">desc</option>
        </select>
      </div>
      <table border="1" cellPadding="6" style={{marginTop:8, width:'100%'}}>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Address</th><th>Role</th><th>Details</th></tr>
        </thead>
        <tbody>
          {users.map(u=>(
            <tr key={u.id}>
              <td>{u.name}</td><td>{u.email}</td><td>{u.address}</td><td>{u.role}</td>
              <td><button onClick={()=>viewUser(u.id)}>View</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedUser && (
        <div style={{marginTop:16, padding:12, border:'1px solid #ddd'}}>
          <h4>User Details</h4>
          <div>Name: {selectedUser.name}</div>
          <div>Email: {selectedUser.email}</div>
          <div>Address: {selectedUser.address}</div>
          <div>Role: {selectedUser.role}</div>
          {selectedUser.role==='OWNER' && (
            <>
              <div>Owner Rating (avg): {selectedUser.rating}</div>
              <div>Total Ratings: {selectedUser.totalRatings}</div>
            </>
          )}
          <button onClick={()=>setSelectedUser(null)}>Close</button>
        </div>
      )}

      <h3 style={{marginTop:24}}>Stores</h3>
      <table border="1" cellPadding="6" style={{width:'100%'}}>
        <thead>
          <tr><th>Name</th><th>Email</th><th>Address</th><th>Rating</th></tr>
        </thead>
        <tbody>
          {stores.map(s=>(
            <tr key={s.id}>
              <td>{s.name}</td><td>{s.email}</td><td>{s.address}</td><td>{s.avg_rating}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
 