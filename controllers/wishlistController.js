const shopify = require('../utils/shopify');

//Add item to wishlist
exports.addToWishlist = async (req, res) => {
  const { customerId, productId } = req.body;

  try {
    const result = await shopify.addProductToWishlist(customerId, productId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

//Get customer wishlist
exports.getWishlist = async (req, res) => {
  const { customerId } = req.query;

  try {
    const productIds = await shopify.getCustomerWishlist(customerId);

    //Fetch full product details for each ID
    const wishlist = await Promise.all(
      productIds.map(async (id) => {
        const product = await shopify.getProductById(id);

        return {
          id,
          handle: product.handle,
          title: product.title,
          price: product.variants[0].price,
          image: product.featured_image || (product.images[0] ? product.images[0].src : null),
          variantId: product.variants[0].id
        };
      })
    );

    res.json({ success: true, data: wishlist });
  } catch (err) {
    console.error("getWishlist error:", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

//Remove item from wishlist
exports.removeFromWishlist = async (req, res) => {
  const { customerId, productId } = req.body;

  try {
    const result = await shopify.removeProductFromWishlist(customerId, productId);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
