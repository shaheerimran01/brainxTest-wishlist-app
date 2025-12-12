// assets/wishlist.js
(function () {
  const BACKEND = "https://brainxwishlist-backend-l7xtvpxu5.vercel.app"; // change when deployed

  function q(sel){return document.querySelector(sel);}

  document.addEventListener("DOMContentLoaded", () => {
    const btn = q("#wishlist-btn");
    if (!btn) return;

    const productId = String(btn.dataset.productId);
    const productHandle = btn.dataset.productHandle;
    const productTitle = btn.dataset.productTitle;
    const label = btn.querySelector(".wishlist-text");
    const customerId = window.ShopifyCustomerId || null;

    if (!customerId) {
      label.textContent = "Login to use wishlist";
      btn.classList.add("wishlist-disabled");
      btn.disabled = true;
      return;
    }

    // Get current wishlist and set initial state
    fetch(`${BACKEND}/api/wishlist?customerId=${encodeURIComponent(customerId)}`)
      .then(r => r.json())
      .then(json => {
        // tolerant parsing: supports backend returning array of IDs or objects
        const list = (json && json.success && Array.isArray(json.data)) ? json.data : [];
        let inWishlist = false;
        if (list.length && typeof list[0] === "object") {
          inWishlist = list.some(item => String(item.id) === productId || String(item.productId) === productId);
        } else {
          inWishlist = list.map(String).includes(productId);
        }
        btn.dataset.inWishlist = inWishlist ? "true" : "false";
        label.textContent = inWishlist ? "Remove from Wishlist" : "❤ Add to Wishlist";
      })
      .catch(err => {
        console.error("Wishlist: failed to fetch initial state", err);
      });

    // Toggle add/remove on click
    btn.addEventListener("click", async (e) => {
      e.preventDefault();
      btn.disabled = true;

      const inWishlist = btn.dataset.inWishlist === "true";
      try {
        if (!inWishlist) {
          // Add: send a payload that includes handle and title so backend can store richer data
          const payload = { customerId: String(customerId), productId: String(productId), handle: productHandle, title: productTitle };
          const res = await fetch(`${BACKEND}/api/wishlist/add`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const json = await res.json();
          if (json && json.success) {
            btn.dataset.inWishlist = "true";
            label.textContent = "Remove from Wishlist";
          } else {
            alert("Could not add to wishlist");
            console.error(json);
          }
        } else {
          const res = await fetch(`${BACKEND}/api/wishlist/remove`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ customerId: String(customerId), productId: String(productId) })
          });
          const json = await res.json();
          if (json && json.success) {
            btn.dataset.inWishlist = "false";
            label.textContent = "❤ Add to Wishlist";
          } else {
            alert("Could not remove from wishlist");
            console.error(json);
          }
        }
      } catch (err) {
        console.error("Wishlist request failed", err);
        alert("Network error. Make sure backend is running.");
      } finally {
        btn.disabled = false;
      }
    });
  });
})();
