const axios = require('axios');

const SHOP = process.env.SHOPIFY_STORE;
const ACCESS_TOKEN = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
const API_VERSION = process.env.SHOPIFY_API_VERSION;

//Shopify admin axios instance
const instance = axios.create({
  baseURL: `https://${SHOP}/admin/api/${API_VERSION}`,
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Access-Token': ACCESS_TOKEN
  }
});

//Add product to wishlist
exports.addProductToWishlist = async (customerId, productId) => {
  const metafields = await instance.get(
    `/customers/${customerId}/metafields.json?namespace=wishlist`
  );

  let wishlist = [];

  //Get existing wishlist values
  if (metafields.data.metafields.length > 0) {
    wishlist = JSON.parse(metafields.data.metafields[0].value);
  }

  //Handle duplicates
  if (!wishlist.includes(productId)) {
    wishlist.push(productId);
  }

  //Update or create metafield
  if (metafields.data.metafields.length > 0) {
    const metafieldId = metafields.data.metafields[0].id;

    await instance.put(`/metafields/${metafieldId}.json`, {
      metafield: {
        value: JSON.stringify(wishlist),
        type: 'json'
      }
    });
  } else {
    await instance.post(`/customers/${customerId}/metafields.json`, {
      metafield: {
        namespace: 'wishlist',
        key: `wishlist_${customerId}`,
        value: JSON.stringify(wishlist),
        type: 'json'
      }
    });
  }

  return wishlist;
};

//Get wishlist full array
exports.getCustomerWishlist = async (customerId) => {
  const response = await instance.get(
    `/customers/${customerId}/metafields.json?namespace=wishlist`
  );

  if (response.data.metafields.length === 0) return [];

  return JSON.parse(response.data.metafields[0].value);
};

//Remove the item from wishlist
exports.removeProductFromWishlist = async (customerId, productId) => {
  const response = await instance.get(
    `/customers/${customerId}/metafields.json?namespace=wishlist`
  );

  if (response.data.metafields.length === 0) return [];

  let wishlist = JSON.parse(response.data.metafields[0].value);
  wishlist = wishlist.filter(id => id !== productId);

  const metafieldId = response.data.metafields[0].id;

  await instance.put(`/metafields/${metafieldId}.json`, {
    metafield: {
      value: JSON.stringify(wishlist),
      type: 'json'
    }
  });

  return wishlist;
};

//Get the full product details
exports.getProductById = async (productId) => {
  try {
    const response = await instance.get(`/products/${productId}.json`);
    return response.data.product;
  } catch (err) {
    console.error(`Failed to fetch product ${productId}:`, err.response?.data || err.message);
    throw new Error(`Could not fetch product ${productId}`);
  }
};
