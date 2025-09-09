const express = require('express');
const { auth, allow } = require('./middleware');
const pool = require('../db');
const { body, validationResult } = require('express-validator');

const router = express.Router();
router.use(auth, allow('ADMIN'));

// dashboard counts
router.get('/dashboard', async (req,res)=>{
  try{
    const [[u]] = await pool.query('SELECT COUNT(*) AS c FROM users');
    const [[s]] = await pool.query('SELECT COUNT(*) AS c FROM stores');
    const [[r]] = await pool.query('SELECT COUNT(*) AS c FROM ratings');
    res.json({users:u.c, stores:s.c, ratings:r.c});
  }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

// add user (admin or normal or owner)
router.post('/users',
  body('name').isLength({min:20,max:60}),
  body('email').isEmail(),
  body('address').isLength({max:400}).optional({nullable:true}),
  body('password').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/),
  body('role').isIn(['ADMIN','USER','OWNER']),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors:errors.array()});
    const {name,email,address,password,role} = req.body;
    try{
      const bcrypt = require('bcrypt');
      const hash = await bcrypt.hash(password,10);
      await pool.query('INSERT INTO users (name,email,address,password_hash,role) VALUES (?,?,?,?,?)',
        [name,email,address||null,hash,role]);
      res.json({message:'User added'});
    }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

// list users with filters and sorting
router.get('/users', async (req,res)=>{
  try{
    const {qName='', qEmail='', qAddress='', qRole='', sort='name', dir='asc'} = req.query;
    const allowedSort = ['name','email','address','role'];
    const sortCol = allowedSort.includes(sort)?sort:'name';
    const sortDir = dir.toLowerCase()==='desc'?'DESC':'ASC';
    const [rows] = await pool.query(
      `SELECT id,name,email,address,role FROM users
       WHERE name LIKE ? AND email LIKE ? AND address LIKE ? AND (?='' OR role=?)
       ORDER BY ${sortCol} ${sortDir}`,
      [`%${qName}%`,`%${qEmail}%`,`%${qAddress}%`, qRole, qRole]
    );
    res.json(rows);
  }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

// user details (include rating if owner)
router.get('/users/:id', async (req,res)=>{
  try{
    const id = req.params.id;
    const [[u]] = await pool.query('SELECT id,name,email,address,role FROM users WHERE id=?',[id]);
    if(!u) return res.status(404).json({message:'Not found'});
    if(u.role==='OWNER'){
      const [[r]] = await pool.query(
        `SELECT ROUND(AVG(r.rating),2) AS avg_rating, COUNT(r.id) AS total
         FROM stores s LEFT JOIN ratings r ON r.store_id=s.id
         WHERE s.owner_user_id=?`,[u.id]
      );
      res.json({...u, rating: r.avg_rating || 0, totalRatings: r.total || 0});
    } else {
      res.json(u);
    }
  }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

// add store
router.post('/stores',
  body('name').isLength({min:1,max:120}),
  body('email').isEmail().optional({nullable:true}),
  body('address').isLength({max:400}).optional({nullable:true}),
  body('owner_user_id').isInt().optional({nullable:true}),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors:errors.array()});
    const {name,email,address,owner_user_id} = req.body;
    try{
      await pool.query(
        'INSERT INTO stores (name,email,address,owner_user_id) VALUES (?,?,?,?)',
        [name,email||null,address||null,owner_user_id||null]
      );
      res.json({message:'Store added'});
    }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

// list stores with rating, filters, sorting
router.get('/stores', async (req,res)=>{
  try{
    const {qName='', qEmail='', qAddress='', sort='name', dir='asc'} = req.query;
    const allowedSort = ['name','email','address','rating'];
    const sortDir = dir.toLowerCase()==='desc'?'DESC':'ASC';
    let sortCol = 's.name';
    if(sort==='email') sortCol='s.email';
    if(sort==='address') sortCol='s.address';
    if(sort==='rating') sortCol='avg_rating';

    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              COALESCE(ROUND(AVG(r.rating),2),0) AS avg_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id=s.id
       WHERE s.name LIKE ? AND (s.email LIKE ? OR s.email IS NULL) AND s.address LIKE ?
       GROUP BY s.id, s.name, s.email, s.address
       ORDER BY ${sortCol} ${sortDir}`,
      [`%${qName}%`,`%${qEmail}%`,`%${qAddress}%`]
    );
    res.json(rows);
  }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

module.exports = router;
