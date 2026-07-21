/**
 * AURA Local Storage Cart & Wishlist State Coordinator
 * Handles persistent data storage, state calculations, and triggers global custom update events.
 */

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem('aura_cart') || '[]');
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem('aura_cart', JSON.stringify(cart));
  window.dispatchEvent(new CustomEvent('cart-updated', { detail: cart }));
}

export function addToCart(product, selectedColor, selectedSize, quantity = 1) {
  const cart = getCart();
  // Match on item + selected attributes
  const existingIndex = cart.findIndex(
    (item) => item.id === product.id && item.color === selectedColor && item.size === selectedSize
  );

  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      slug: product.slug,
      name: product.name,
      brand: product.brand,
      category: product.category,
      price: product.price,
      discount: product.discount,
      color: selectedColor,
      size: selectedSize,
      imageDesign: product.images[0],
      colors: product.colors, // Store hex codes list
      quantity: quantity,
      stock: product.stock
    });
  }
  saveCart(cart);
}

export function removeFromCart(id, color, size) {
  let cart = getCart();
  cart = cart.filter((item) => !(item.id === id && item.color === color && item.size === size));
  saveCart(cart);
}

export function updateQuantity(id, color, size, quantity) {
  const cart = getCart();
  const item = cart.find((item) => item.id === id && item.color === color && item.size === size);
  if (item) {
    item.quantity = Math.max(1, quantity);
    saveCart(cart);
  }
}

export function clearCart() {
  saveCart([]);
}

// Calculations
export function calculateCartMetrics() {
  const cart = getCart();
  let subtotal = 0;
  let totalQuantity = 0;

  cart.forEach((item) => {
    const discountedPrice = item.price * (1 - (item.discount || 0) / 100);
    subtotal += discountedPrice * item.quantity;
    totalQuantity += item.quantity;
  });

  const shippingCost = subtotal > 1500 ? 0 : (totalQuantity > 0 ? 100 : 0); // Free shipping over 1500 Taka
  const totalPrice = subtotal + shippingCost;

  return {
    subtotal,
    totalQuantity,
    shippingCost,
    totalPrice
  };
}

// Wishlist Logic
export function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem('aura_wishlist') || '[]');
  } catch {
    return [];
  }
}

export function toggleWishlist(product) {
  const wishlist = getWishlist();
  const index = wishlist.findIndex((p) => p.id === product.id);

  if (index > -1) {
    wishlist.splice(index, 1);
  } else {
    wishlist.push(product);
  }

  localStorage.setItem('aura_wishlist', JSON.stringify(wishlist));
  window.dispatchEvent(new CustomEvent('wishlist-updated', { detail: wishlist }));
  return index === -1; // returns true if added, false if removed
}

export function isInWishlist(productId) {
  const wishlist = getWishlist();
  return wishlist.some((p) => p.id === productId);
}

// Synchronize global badges in the navigation bar
export function syncNavBadges() {
  const cart = getCart();
  const wishlist = getWishlist();

  const cartBadge = document.getElementById('cart-badge');
  const wishlistBadge = document.getElementById('wishlist-badge');

  if (cartBadge) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (totalItems > 0) {
      cartBadge.textContent = totalItems;
      cartBadge.classList.remove('opacity-0', 'scale-75');
      cartBadge.classList.add('opacity-100', 'scale-100');
    } else {
      cartBadge.classList.add('opacity-0', 'scale-75');
      cartBadge.classList.remove('opacity-100', 'scale-100');
    }
  }

  if (wishlistBadge) {
    const totalItems = wishlist.length;
    if (totalItems > 0) {
      wishlistBadge.textContent = totalItems;
      wishlistBadge.classList.remove('opacity-0', 'scale-75');
      wishlistBadge.classList.add('opacity-100', 'scale-100');
    } else {
      wishlistBadge.classList.add('opacity-0', 'scale-75');
      wishlistBadge.classList.remove('opacity-100', 'scale-100');
    }
  }
}
