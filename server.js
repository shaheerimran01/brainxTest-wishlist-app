require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

//Allow cross-origin requests
app.use(cors());

app.use(express.json());

//Simple test route to check server status
app.get('/test', (req, res) => {
  res.send('Server is working!');
});

//Wishlist routes
const wishlistRoutes = require('./routes/wishlist');
app.use('/api/wishlist', wishlistRoutes);

//Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
