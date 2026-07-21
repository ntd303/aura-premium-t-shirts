import { renderTShirtSVG } from '../tshirt-renderer.js';
import { 
  getCart, 
  removeFromCart, 
  updateQuantity, 
  clearCart, 
  calculateCartMetrics 
} from '../cart-state.js';

// Division & District database for Bangladesh (Checkout dropdown helpers)
const locationData = {
  "Dhaka": ["Dhaka-North", "Dhaka-South", "Gazipur", "Narayanganj", "Savar", "Tongi"],
  "Chittagong": ["Chittagong", "Cox's Bazar", "Comilla", "Feni", "Noakhali"],
  "Rajshahi": ["Rajshahi", "Bogra", "Pabna", "Naogaon"],
  "Sylhet": ["Sylhet", "Moulvibazar", "Habiganj", "Sunamganj"],
  "Khulna": ["Khulna", "Jessore", "Bagerhat", "Satkhira"],
  "Barisal": ["Barisal", "Bhola", "Patuakhali"],
  "Rangpur": ["Rangpur", "Dinajpur", "Saidpur"],
  "Mymensingh": ["Mymensingh", "Netrokona", "Sherpur"]
};

// CART PAGE RENDERER
export function renderCartPage(container, showToast) {
  const cart = getCart();
  const metrics = calculateCartMetrics();

  if (cart.length === 0) {
    container.innerHTML = `
      <section class="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 animate-fade-in">
        <span class="p-5 rounded-full bg-white/5 border border-white/10 text-gray-500 inline-block">
          <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shopping-cart"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
        </span>
        <div class="space-y-1">
          <h1 class="font-display font-bold text-3xl text-white">Your Cart is Empty</h1>
          <p class="text-gray-500 text-sm font-sans max-w-sm mx-auto">You have not archived any premium engineered t-shirts yet. Explore our latest drop and claim your sizes.</p>
        </div>
        <a href="#/shop" class="inline-block px-8 py-3.5 rounded-xl bg-[#0E45EB] hover:bg-[#0832B5] font-display text-sm font-semibold tracking-wider text-white shadow-lg transition-transform hover:scale-[1.02]">
          GO TO SHOP
        </a>
      </section>
    `;
    return;
  }

  // Find color hex code of item from its configurations array or options
  const getColorHex = (item) => {
    if (item.colorHex) return item.colorHex;
    const matched = item.colors && item.colors.find(c => c.name === item.color);
    return matched ? matched.hex : '#0E45EB';
  };

  container.innerHTML = `
    <section class="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
      <h1 class="font-display font-black text-3xl sm:text-4xl text-white tracking-tight mb-10 border-b border-white/12 pb-6 uppercase">
        SHOPPING CART<span class="text-[#0E45EB]">.</span>
      </h1>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        <!-- Cart Items List Grid (8 Columns) -->
        <div class="lg:col-span-8 space-y-4">
          <div class="flex items-center justify-between text-xs font-mono text-white/40 uppercase tracking-widest pb-2 border-b border-white/12 hidden md:flex">
            <span>Product Details</span>
            <div class="flex gap-20 mr-12 font-semibold">
              <span>Quantity</span>
              <span>Total Price</span>
            </div>
          </div>

          ${cart.map(item => {
            const finalPrice = item.price * (1 - (item.discount || 0) / 100);
            const totalItemCost = finalPrice * item.quantity;
            const hex = getColorHex(item);

            return `
              <div class="glass-card p-5 grid grid-cols-1 md:grid-cols-12 items-center gap-5 relative group" data-item-id="${item.id}" data-item-color="${item.color}" data-item-size="${item.size}">
                
                <!-- Product Image & Meta Column -->
                <div class="md:col-span-6 flex items-center gap-5">
                  <a href="${item.slug ? '#/product/' + item.slug : '#/lab'}" class="w-20 h-20 bg-white/[0.01] border border-white/5 rounded-xl flex items-center justify-center p-2 flex-shrink-0">
                    ${renderTShirtSVG(hex, item.imageDesign, { width: '100%', height: '100%', showShadow: false, interactive: false, ...(item.options || {}) })}
                  </a>
                  <div class="space-y-1">
                    <p class="text-[10px] text-gray-500 font-mono uppercase tracking-widest">${item.brand || 'AURA LAB'}</p>
                    <h3 class="font-display font-semibold text-white hover:text-[#0E45EB] transition-colors">
                      <a href="${item.slug ? '#/product/' + item.slug : '#/lab'}">${item.name}</a>
                    </h3>
                    <div class="flex flex-wrap gap-2 text-xs font-sans text-gray-400">
                      <span class="flex items-center gap-1">
                        Color: <span class="w-2.5 h-2.5 rounded-full inline-block border border-white/10" style="background-color: ${hex}"></span> ${item.color}
                      </span>
                      <span>•</span>
                      <span>Size: <strong class="font-mono text-white">${item.size}</strong></span>
                    </div>
                  </div>
                </div>

                <!-- Quantity Controls Column -->
                <div class="md:col-span-3 flex items-center justify-between md:justify-center">
                  <span class="text-xs text-gray-500 uppercase font-mono md:hidden">Quantity</span>
                  <div class="flex items-center border border-white/12 rounded-lg bg-[#050505] p-1 h-9 font-mono">
                    <button class="cart-qty-dec w-8 h-8 rounded hover:bg-white/5 text-gray-400 hover:text-white font-bold cursor-pointer" data-id="${item.id}" data-color="${item.color}" data-size="${item.size}">-</button>
                    <span class="px-3 text-xs text-white font-semibold">${item.quantity}</span>
                    <button class="cart-qty-inc w-8 h-8 rounded hover:bg-white/5 text-gray-400 hover:text-white font-bold cursor-pointer" data-id="${item.id}" data-color="${item.color}" data-size="${item.size}">+</button>
                  </div>
                </div>

                <!-- Total Pricing and removal Column -->
                <div class="md:col-span-3 flex items-center justify-between md:justify-end gap-6">
                  <span class="text-xs text-gray-500 uppercase font-mono md:hidden">Total Price</span>
                  <div class="text-right">
                    <span class="font-display font-bold text-white text-base block">৳${totalItemCost.toFixed(2)}</span>
                    <span class="text-[10px] text-gray-500 font-sans block">৳${finalPrice.toFixed(2)} each</span>
                  </div>
                  
                  <!-- Trash button -->
                  <button class="cart-item-remove p-2 rounded-lg text-gray-500 hover:text-red-500 hover:bg-red-950/10 transition-all" data-id="${item.id}" data-color="${item.color}" data-size="${item.size}" title="Remove Item">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-2"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
                  </button>
                </div>

              </div>
            `;
          }).join('')}

          <!-- Cart Action Footers -->
          <div class="flex items-center justify-between pt-6">
            <a href="#/shop" class="px-5 py-2.5 rounded-lg border border-white/12 hover:border-white/30 text-xs font-bold tracking-widest font-display text-white uppercase transition-colors">
              Continue Shopping
            </a>
            <button id="cart-clear-all" class="px-5 py-2.5 rounded-lg border border-red-500/20 hover:border-red-500 hover:bg-red-950/10 text-xs font-bold tracking-widest font-display text-red-400 uppercase transition-all cursor-pointer">
              Empty Cart
            </button>
          </div>
        </div>

        <!-- Order Summary Sidebar Column (4 Columns) -->
        <div class="lg:col-span-4 space-y-6">
          <div class="glass-card p-6 space-y-6">
            <h2 class="font-display text-[11px] font-bold tracking-widest text-white uppercase pb-4 border-b border-white/12">ORDER SUMMARY</h2>
            
            <div class="space-y-3.5 text-xs font-mono text-white/60">
              <div class="flex justify-between">
                <span>Subtotal</span>
                <span class="text-white font-semibold">৳${metrics.subtotal.toFixed(2)}</span>
              </div>
              
              <div class="flex justify-between">
                <span>Shipping Courier</span>
                ${metrics.shippingCost === 0 ? `
                  <span class="text-green-400 font-bold uppercase">FREE SHIPPING</span>
                ` : `
                  <span class="text-white font-semibold">৳${metrics.shippingCost.toFixed(2)}</span>
                `}
              </div>

              ${metrics.subtotal < 1500 ? `
                <!-- Courier meter bar progress -->
                <div class="p-3 bg-white/[0.01] border border-white/12 rounded-lg space-y-1.5 text-[10px] text-white/40">
                  <div class="flex justify-between">
                    <span>Add <strong>৳${(1500 - metrics.subtotal).toFixed(2)}</strong> more for <strong>FREE shipping</strong></span>
                    <span>${Math.round((metrics.subtotal / 1500) * 100)}%</span>
                  </div>
                  <div class="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div class="h-full bg-[#0E45EB]" style="width: ${(metrics.subtotal / 1500) * 100}%"></div>
                  </div>
                </div>
              ` : `
                <div class="p-3 bg-green-950/20 border border-green-800/30 text-green-400 text-[10px] rounded-lg flex items-center gap-2">
                  <span>✨ <strong>Free shipping applied</strong> on your order!</span>
                </div>
              `}

              <div class="border-t border-white/12 pt-4 flex justify-between items-baseline text-sm">
                <span class="font-display font-bold text-white uppercase tracking-wider">Grand Total</span>
                <span class="font-display font-black text-2xl text-white font-mono">৳${metrics.totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <!-- Proceed button -->
            <a href="#/checkout" class="w-full h-12 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-bold tracking-widest text-white transition-all flex items-center justify-center gap-2 uppercase cursor-pointer">
              PROCEED TO CHECKOUT
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" x2="19" y1="12" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </a>
          </div>
        </div>

      </div>
    </section>
  `;

  hookCartEvents(container, showToast);
}

function hookCartEvents(container, showToast) {
  // Increase qty clicks
  container.querySelectorAll('.cart-qty-inc').forEach(btn => {
    btn.onclick = () => {
      const id = parseInt(btn.getAttribute('data-id'));
      const color = btn.getAttribute('data-color');
      const size = btn.getAttribute('data-size');
      const cart = getCart();
      const item = cart.find(i => i.id === id && i.color === color && i.size === size);
      if (item) {
        if (item.quantity < item.stock) {
          updateQuantity(id, color, size, item.quantity + 1);
          renderCartPage(container, showToast);
        } else {
          showToast(`Cannot exceed warehouse stock limits (${item.stock} available)`);
        }
      }
    };
  });

  // Decrease qty clicks
  container.querySelectorAll('.cart-qty-dec').forEach(btn => {
    btn.onclick = () => {
      const id = parseInt(btn.getAttribute('data-id'));
      const color = btn.getAttribute('data-color');
      const size = btn.getAttribute('data-size');
      const cart = getCart();
      const item = cart.find(i => i.id === id && i.color === color && i.size === size);
      if (item && item.quantity > 1) {
        updateQuantity(id, color, size, item.quantity - 1);
        renderCartPage(container, showToast);
      }
    };
  });

  // Remove specific item click
  container.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.onclick = () => {
      const id = parseInt(btn.getAttribute('data-id'));
      const color = btn.getAttribute('data-color');
      const size = btn.getAttribute('data-size');
      
      const card = container.querySelector(`.glass-card[data-item-id="${id}"][data-item-color="${color}"][data-item-size="${size}"]`);
      if (card) {
        card.classList.add('closing');
        setTimeout(() => {
          removeFromCart(id, color, size);
          renderCartPage(container, showToast);
          showToast('Item removed from cart.');
        }, 250);
      }
    };
  });

  // Clear cart triggers
  const clearBtn = container.querySelector('#cart-clear-all');
  if (clearBtn) {
    clearBtn.onclick = () => {
      clearCart();
      renderCartPage(container, showToast);
      showToast('Shopping cart emptied.');
    };
  }
}


// CHECKOUT PAGE RENDERER
export function renderCheckoutPage(container, showToast) {
  const cart = getCart();
  const metrics = calculateCartMetrics();

  if (cart.length === 0) {
    container.innerHTML = `
      <section class="py-20 text-center space-y-4 animate-fade-in">
        <h1 class="font-display font-bold text-2xl text-white">No items to checkout</h1>
        <p class="text-sm text-gray-500 font-sans">Please add items to your cart before proceeding.</p>
        <a href="#/shop" class="inline-block px-6 py-2.5 rounded-lg bg-[#0E45EB] text-white text-xs font-semibold font-display">
          RETURN TO SHOP
        </a>
      </section>
    `;
    return;
  }

  // Find color hex
  const getColorHex = (item) => {
    if (item.colorHex) return item.colorHex;
    const matched = item.colors && item.colors.find(c => c.name === item.color);
    return matched ? matched.hex : '#0E45EB';
  };

  container.innerHTML = `
    <section class="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
      <h1 class="font-display font-black text-3xl sm:text-4xl text-white tracking-tight mb-10 border-b border-white/12 pb-6 uppercase">
        SECURE CHECKOUT<span class="text-[#0E45EB]">.</span>
      </h1>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        <!-- Left Column: Shipping Billing Form (7 columns) -->
        <div class="lg:col-span-7">
          <form id="checkout-form" class="glass-card p-8 space-y-6">
            <h2 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/12 pb-4">DELIVERY DETAILS</h2>
            
            <!-- Customer info -->
            <div class="space-y-4 font-mono text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Full Name <span class="text-red-500">*</span></label>
                  <input type="text" id="check-fullname" required placeholder="John Doe" class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
                </div>
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Phone Number <span class="text-red-500">*</span></label>
                  <input type="tel" id="check-phone" required placeholder="e.g. +88017XXXXXXXX" class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
                </div>
              </div>

              <div>
                <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Corporate Email Address <span class="text-white/30">(Optional)</span></label>
                <input type="email" id="check-email" placeholder="john.doe@company.com" class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
              </div>

              <!-- Division & District select logic -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Division <span class="text-red-500">*</span></label>
                  <select id="check-division" required class="w-full px-3 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB] text-xs cursor-pointer">
                    <option value="">Select Division</option>
                    ${Object.keys(locationData).map(div => `<option value="${div}">${div}</option>`).join('')}
                  </select>
                </div>
                
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">District / Area <span class="text-red-500">*</span></label>
                  <select id="check-district" required disabled class="w-full px-3 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white/40 focus:outline-none focus:border-[#0E45EB] text-xs cursor-pointer">
                    <option value="">Select District</option>
                  </select>
                </div>

                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Postal Code <span class="text-red-500">*</span></label>
                  <input type="text" id="check-postal" required placeholder="1212" class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
                </div>
              </div>

              <div>
                <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Full Residential Address <span class="text-red-500">*</span></label>
                <input type="text" id="check-address" required placeholder="House No, Road No, Sector, Block, Apartment..." class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
              </div>

              <div>
                <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Special Courier Delivery Notes</label>
                <textarea id="check-notes" rows="3" placeholder="e.g. Leave with guard house. Call before arrival. Ring the bell." class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]"></textarea>
              </div>

            </div>

            <!-- Payment selection (Cash on delivery default) -->
            <div class="space-y-4 pt-4 border-t border-white/12">
              <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">PAYMENT OPTION</h3>
              <div class="p-4 bg-white/5 border border-white/12 rounded-lg flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span class="p-2 rounded bg-[#0E45EB]/10 text-[#0E45EB]">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-banknote"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>
                  </span>
                  <div class="font-sans">
                    <p class="text-xs font-bold text-white uppercase tracking-wider">Cash on Delivery (COD)</p>
                    <p class="text-[11px] text-white/50 mt-0.5">Pay inside Bangladesh upon physical parcel arrival.</p>
                  </div>
                </div>
                <!-- Selected bullet indicator -->
                <span class="w-4 h-4 rounded-full border-4 border-[#0E45EB] bg-white"></span>
              </div>
            </div>

            <!-- Order Submit Button -->
            <button type="submit" class="w-full h-14 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] hover:scale-[1.01] transition-all font-display text-xs font-bold tracking-widest text-white uppercase cursor-pointer">
              CONFIRM & PLACE COD ORDER
            </button>

          </form>
        </div>

        <!-- Right Column: Sidebar summaries (5 columns) -->
        <div class="lg:col-span-5 space-y-6">
          <div class="glass-card p-6 space-y-6">
            <h2 class="font-display text-sm font-semibold tracking-wider text-white uppercase pb-4 border-b border-white/5">ORDER SUMMARY</h2>
            
            <!-- Items scroll List -->
            <div class="divide-y divide-white/5 max-h-[300px] overflow-y-auto pr-2 space-y-3 pb-4">
              ${cart.map(item => {
                const itemHex = getColorHex(item);
                const finalP = item.price * (1 - item.discount / 100);
                return `
                  <div class="flex items-center justify-between gap-4 py-3 first:pt-0 font-sans text-sm">
                    <div class="flex items-center gap-3">
                      <div class="w-12 h-12 bg-white/[0.01] border border-white/5 rounded-lg flex items-center justify-center p-1.5 flex-shrink-0">
                        ${renderTShirtSVG(itemHex, item.imageDesign, { width: '100%', height: '100%', showShadow: false, interactive: false, ...(item.options || {}) })}
                      </div>
                      <div>
                        <h4 class="text-white font-medium line-clamp-1 leading-tight">${item.name}</h4>
                        <p class="text-[10px] text-gray-500 font-mono uppercase tracking-wider">${item.size} / ${item.color} x${item.quantity}</p>
                      </div>
                    </div>
                    <span class="font-mono text-white font-medium">৳${(finalP * item.quantity).toFixed(2)}</span>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Breakdown -->
            <div class="space-y-3.5 text-sm font-sans border-t border-white/5 pt-4">
              <div class="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span class="text-white font-mono font-medium">৳${metrics.subtotal.toFixed(2)}</span>
              </div>
              <div class="flex justify-between text-gray-400">
                <span>Shipping Courier</span>
                ${metrics.shippingCost === 0 ? `
                  <span class="text-green-400 font-mono font-bold uppercase text-xs">FREE SHIPPING</span>
                ` : `
                  <span class="text-white font-mono font-medium">৳${metrics.shippingCost.toFixed(2)}</span>
                `}
              </div>
              <div class="border-t border-white/5 pt-4 flex justify-between items-baseline">
                <span class="font-display font-semibold text-white">Grand Total</span>
                <span class="font-display font-bold text-2xl text-white font-mono">৳${metrics.totalPrice.toFixed(2)}</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  `;

  hookCheckoutEvents(container, cart, metrics, showToast);
}

function hookCheckoutEvents(container, cart, metrics, showToast) {
  const divisionSelect = container.querySelector('#check-division');
  const districtSelect = container.querySelector('#check-district');

  // Load districts depending on division selection
  if (divisionSelect && districtSelect) {
    divisionSelect.onchange = (e) => {
      const selectedDiv = e.target.value;
      if (selectedDiv && locationData[selectedDiv]) {
        districtSelect.disabled = false;
        districtSelect.className = "w-full px-3 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB] text-xs cursor-pointer";
        districtSelect.innerHTML = `<option value="">Select District</option>` + 
          locationData[selectedDiv].map(dist => `<option value="${dist}">${dist}</option>`).join('');
      } else {
        districtSelect.disabled = true;
        districtSelect.className = "w-full px-3 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white/40 focus:outline-none focus:border-[#0E45EB] text-xs cursor-pointer";
        districtSelect.innerHTML = `<option value="">Select District</option>`;
      }
    };
  }

  // Handle Form submit
  const form = container.querySelector('#checkout-form');
  if (form) {
    form.onsubmit = async (e) => {
      e.preventDefault();

      const customerInfo = {
        fullName: container.querySelector('#check-fullname').value,
        phoneNumber: container.querySelector('#check-phone').value,
        email: container.querySelector('#check-email').value,
        division: container.querySelector('#check-division').value,
        district: container.querySelector('#check-district').value,
        postalCode: container.querySelector('#check-postal').value,
        fullAddress: container.querySelector('#check-address').value,
        deliveryNotes: container.querySelector('#check-notes').value
      };

      // Compile order payload
      const orderPayload = {
        customerInfo,
        orderedProducts: cart.map(item => ({
          id: item.id,
          name: item.name,
          brand: item.brand,
          price: item.price * (1 - item.discount / 100),
          color: item.color,
          size: item.size,
          quantity: item.quantity
        })),
        totalQuantity: metrics.totalQuantity,
        totalPrice: metrics.totalPrice,
        timestamp: new Date().toISOString()
      };

      try {
        showToast('Transmitting secure order data...');
        
        const response = await fetch('/api/order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderPayload)
        });

        const data = await response.json();

        if (response.ok && data.success) {
          // Empty cart and direct to majestic success view
          clearCart();
          renderOrderSuccess(container, data.orderId, customerInfo, orderPayload.orderedProducts, metrics.totalPrice);
          showToast('Order confirmed! Checked out successfully.');
        } else {
          showToast(`Order failed: ${data.error || 'Server error'}`);
        }
      } catch (error) {
        console.error('Checkout error:', error);
        showToast('Communication fault with order server. Try again.');
      }
    };
  }
}

// SUCCESS VIEW RENDERER
function renderOrderSuccess(container, orderId, customer, items, total) {
  container.innerHTML = `
    <section class="py-16 max-w-3xl mx-auto px-4 text-center space-y-8 animate-fade-in">
      <div class="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-950 border border-green-800 text-green-400 relative">
        <span class="absolute inset-0 w-full h-full rounded-full bg-green-500/10 animate-ping"></span>
        <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-check"><path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2c.5.12.76.54.76.97Z"/><path d="m9 12 2 2 4-4"/></svg>
      </div>

      <div class="space-y-2">
        <h1 class="font-display font-black text-3xl sm:text-4xl text-white tracking-tight leading-none uppercase">ORDER DISPATCHED SECURELY<span class="text-[#0E45EB]">.</span></h1>
        <p class="text-xs text-white/40 font-mono uppercase tracking-wider">ORDER IDENTIFIER: <span class="text-white font-semibold">${orderId}</span></p>
      </div>

      <div class="glass-card p-6 rounded-lg border border-white/12 text-left font-mono text-xs space-y-4">
        <h3 class="font-display text-[10px] font-bold tracking-widest text-white uppercase border-b border-white/12 pb-3">DELIVERY DETAILS</h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-white/75">
          <div>
            <p class="text-[10px] uppercase tracking-wider text-white/40">Customer Name</p>
            <p class="font-bold text-white">${customer.fullName}</p>
          </div>
          <div>
            <p class="text-[10px] uppercase tracking-wider text-white/40">Phone Contact</p>
            <p class="font-bold text-white">${customer.phoneNumber}</p>
          </div>
          <div class="sm:col-span-2">
            <p class="text-[10px] uppercase tracking-wider text-white/40">Shipping Destination</p>
            <p class="font-bold text-white">${customer.fullAddress}, ${customer.district}, ${customer.division} (${customer.postalCode})</p>
          </div>
        </div>
      </div>

      <div class="glass-card p-6 rounded-lg border border-white/12 text-left font-mono text-xs space-y-3">
        <h3 class="font-display text-[10px] font-bold tracking-widest text-white uppercase border-b border-white/12 pb-3">ITEMS ORDERED</h3>
        ${items.map(i => `
          <div class="flex justify-between text-white/75 py-1">
            <span>${i.name} (${i.size}/${i.color}) x${i.quantity}</span>
            <span class="font-semibold text-white">৳${(i.price * i.quantity).toFixed(2)}</span>
          </div>
        `).join('')}
        <div class="border-t border-white/12 pt-3 flex justify-between font-display font-bold text-sm text-white uppercase tracking-wider">
          <span>Amount due (COD)</span>
          <span class="font-mono text-base font-black">৳${total.toFixed(2)}</span>
        </div>
      </div>

      <div class="p-5 bg-white/[0.01] border border-white/12 rounded-lg text-xs text-white/50 font-sans max-w-xl mx-auto leading-relaxed">
        <strong>What's Next?</strong> We have transmitted your billing invoice. Our local support dispatch desk will contact you via phone call within 1-2 hours to verify delivery scheduling. Your premium t-shirts should arrive in 1-3 business days.
      </div>

      <div class="flex flex-col sm:flex-row justify-center gap-4">
        <a href="#/shop" class="px-8 py-3.5 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-bold tracking-widest text-white uppercase transition-colors cursor-pointer">
          CONTINUE SHOPPING
        </a>
        <a href="#/" class="px-8 py-3.5 rounded-lg border border-white/12 hover:bg-white/5 font-display text-xs font-bold tracking-widest text-white uppercase transition-all cursor-pointer">
          GO TO HOME
        </a>
      </div>
    </section>
  `;
}
