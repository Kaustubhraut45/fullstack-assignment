const express = require('express');
const { auth, allow } = require('./middleware');
const pool = require('../db');
const { body, validationResult } = require('express-validator');
const bcrypt = require('bcrypt');

const router = express.Router();
router.use(auth, allow('USER'));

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

// list stores (with my own submitted rating)
router.get('/stores', async (req,res)=>{
  try{
    const {qName='', qAddress='', sort='name', dir='asc'} = req.query;
    const sortDir = dir.toLowerCase()==='desc'?'DESC':'ASC';
    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.address,
              COALESCE(ROUND(AVG(r.rating),2),0) AS avg_rating,
              (SELECT rating FROM ratings WHERE user_id=? AND store_id=s.id) AS my_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id=s.id
       WHERE s.name LIKE ? AND s.address LIKE ?
       GROUP BY s.id, s.name, s.address
       ORDER BY s.name ${sortDir}`,
       [req.user.id, `%${qName}%`, `%${qAddress}%`]
    );
    res.json(rows);
  }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

// submit or update rating (1-5)
router.post('/rate',
  body('store_id').isInt(),
  body('rating').isInt({min:1,max:5}),
  async (req,res)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors:errors.array()});
    const {store_id, rating} = req.body;
    try{
      await pool.query(
        `INSERT INTO ratings (user_id, store_id, rating) VALUES (?,?,?)
         ON DUPLICATE KEY UPDATE rating=VALUES(rating), updated_at=CURRENT_TIMESTAMP`,
         [req.user.id, store_id, rating]
      );
      res.json({message:'Rating saved'});
    }catch(e){ console.error(e); res.status(500).json({message:'Server error'}); }
});

module.exports = router;
