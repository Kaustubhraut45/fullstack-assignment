const express = require('express');
const { auth, allow } = require('./middleware');
const pool = require('../db');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');

const router = express.Router();
router.use(auth, allow('OWNER'));

// change password
router.post('/change-password',
  body('oldPassword').isLength({min:8,max:16}),
  body('newPassword').isLength({min:8,max:16}).matches(/[A-Z]/).matches(/[^A-Za-z0-9]/),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors:errors.array()});
    try{
      const [[u]] = await pool.query('SELECT id,password_hash FROM users WHERE id=?',[req.user.id]);
      if(!u) return res.status(404).json({message:'User not found'});
      const ok = await bcrypt.compare(req.body.oldPassword,u.password_hash);
      if(!ok) return res.status(400).json({message:'Old password wrong'});
      const hash = await bcrypt.hash(req.body.newPassword,10);
      await pool.query('UPDATE users SET password_hash=? WHERE id=?',[hash, req.user.id]);
      res.json({message:'Password updated'});
    }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

// dashboard: list raters and average
router.get('/dashboard', async (req,res)=>{
  try{
    // find store owned by this user
    const [[store]] = await pool.query('SELECT id,name FROM stores WHERE owner_user_id=? LIMIT 1',[req.user.id]);
    if(!store) return res.json({store:null, avg:0, total:0, users:[]});
    const [[agg]] = await pool.query(
      'SELECT ROUND(AVG(rating),2) AS avg, COUNT(*) AS total FROM ratings WHERE store_id=?',[store.id]
    );
    const [users] = await pool.query(
      `SELECT u.name, u.email, r.rating, r.updated_at
       FROM ratings r JOIN users u ON u.id=r.user_id
       WHERE r.store_id=? ORDER BY r.updated_at DESC`,[store.id]
    );
    res.json({store:store.name, avg: agg.avg||0, total: agg.total||0, users});
  }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

module.exports = router;
