const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const { body, validationResult } = require('express-validator');

const router = express.Router();

router.post('/signup',
  body('name').isLength({min:15,max:60}),
  body('email').isEmail(),
  body('address').isLength({max:400}).optional({nullable:true}),
  body('password').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors:errors.array()});
    const {name,email,address,password} = req.body;
    try{
      const [exists] = await pool.query('SELECT id FROM users WHERE email=?',[email]);
      if(exists.length) return res.status(400).json({message:'Email exists'});
      const hash = await bcrypt.hash(password,10);
      await pool.query(
        'INSERT INTO users (name,email,address,password_hash,role) VALUES (?,?,?,?,?)',
        [name,email,address||null,hash,'USER']
      );
      return res.json({message:'Signup ok'});
    }catch(e){
      console.error(e);
      return res.status(500).json({message:'Server error'});
    }
});

router.post('/login',
  body('email').isEmail(),
  body('password').isLength({min:8,max:16}),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors:errors.array()});
    const {email,password} = req.body;
    try{
      const [rows] = await pool.query('SELECT id,name,email,role,password_hash FROM users WHERE email=?',[email]);
      if(!rows.length) return res.status(400).json({message:'Invalid credentials'});
      const u = rows[0];
      console.log('Password hash:', u.password_hash); 
const ok = await bcrypt.compare(password, u.password_hash);
      console.log('User:', u);
      console.log('Password hash:', u.password_hash);
      console.log('Password input:', password);

      if(!ok) return res.status(400).json({message:'Invalid credentials'});
      const token = jwt.sign({id:u.id,name:u.name,email:u.email,role:u.role}, process.env.JWT_SECRET, {expiresIn:'2d'});
      return res.json({token, role:u.role, name:u.name});
    }catch(e){
      console.error(e);
      return res.status(500).json({message:'Server error'});
    }
});

router.post('/change-password',
  body('oldPassword').isLength({min:8,max:16}),
  body('newPassword').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/),
  async (req,res)=>{
    // This route will be wrapped by auth in role routers
    res.status(400).json({message:'use /api/user/change-password or /api/owner/change-password'});
});

module.exports = router;
