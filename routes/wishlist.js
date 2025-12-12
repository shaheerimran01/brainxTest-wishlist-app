const express = require('express');
const router = express.Router();

const {
  addToWishlist,
  getWishlist,
  removeFromWishlist
} = require('../controllers/wishlistController');

//Add the product
router.post('/add', addToWishlist);

//Get wishlist
router.get('/', getWishlist);

//Remove product
router.delete('/remove', removeFromWishlist);

module.exports = router;
