const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./src/auth.js');
const adminRoutes = require('./src/admin.js');
const userRoutes = require('./src/user.js');
const ownerRoutes = require('./src/owner.js');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);

app.get('/', (req,res)=>res.json({ok:true}));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({message:'Server error'});
});

app.listen(process.env.PORT, ()=> console.log('API on', process.env.PORT));
