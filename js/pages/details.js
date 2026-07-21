import { renderTShirtSVG } from '../tshirt-renderer.js';
import { toggleWishlist, isInWishlist, addToCart } from '../cart-state.js';

export function renderProductDetails(container, products, slug, showToast) {
  const product = products.find(p => p.slug === slug);
  
  if (!product) {
    container.innerHTML = `
      <div class="py-20 text-center space-y-4">
        <h2 class="font-display font-bold text-2xl text-white">Product Not Found</h2>
        <p class="text-sm text-gray-500 font-sans">The requested blueprint could not be fetched.</p>
        <a href="#/shop" class="inline-block px-6 py-2.5 rounded-lg bg-[#0E45EB] text-white text-xs font-semibold tracking-wider font-display">
          RETURN TO SHOP
        </a>
      </div>
    `;
    return;
  }

  // Local Page State for interactive selections
  let selectedColor = product.colors[0];
  let selectedSize = product.sizes[0];
  let selectedQty = 1;
  let activeTab = 'description'; // 'description' or 'specifications' or 'reviews'

  // Dynamic reviews mock data (stores state in memory per product view)
  if (!product.reviewsList) {
    product.reviewsList = [
      { author: 'Dominik S.', rating: 5, date: 'June 14, 2026', title: 'Flawless tailoring', comment: 'I have ordered 4 colors. The rib knit neck hasn\'t stretched at all. Solid mid-heavy fabric draping perfectly.' },
      { author: 'Elena R.', rating: 5, date: 'May 28, 2026', title: 'Silken flow is unreal', comment: 'The supima-silk blend fits like a high-fashion evening piece. Incredibly breathable and looks elite under a blazer.' }
    ];
  }

  function renderPage() {
    const hasDiscount = product.discount > 0;
    const finalPrice = product.price * (1 - product.discount / 100);
    const isFav = isInWishlist(product.id);
    const relatedProducts = products.filter(p => p.category === product.category && p.id !== product.id).slice(0, 3);

    container.innerHTML = `
      <section class="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        
        <!-- Breadcrumbs -->
        <nav class="flex text-xs font-mono text-gray-500 gap-2 mb-10">
          <a href="#/" class="hover:text-white">HOME</a>
          <span>/</span>
          <a href="#/shop" class="hover:text-white">SHOP</a>
          <span>/</span>
          <a href="#/shop?category=${product.category}" class="hover:text-white uppercase">${product.category}</a>
          <span>/</span>
          <span class="text-gray-300 uppercase">${product.name}</span>
        </nav>

        <!-- Columns Split -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
          
          <!-- Image Gallery Stage -->
          <div class="lg:col-span-6 space-y-4">
            <div class="zoom-container aspect-square rounded-2xl bg-white/[0.01] border border-white/5 p-8 flex items-center justify-center relative shadow-2xl overflow-hidden glass-panel group/detail-canvas" id="detail-zoom-box">
              <div class="absolute inset-0 bg-gradient-to-tr from-[#0E45EB]/5 to-transparent opacity-50"></div>
              
              <!-- Floating Copy & Paste controls overlay -->
              <div class="absolute top-4 right-4 z-20 flex gap-2 opacity-0 group-hover/detail-canvas:opacity-100 transition-opacity duration-300">
                <button class="detail-copy-btn px-3 py-1.5 rounded-lg bg-black/80 hover:bg-[#0E45EB] text-white border border-white/10 transition-colors flex items-center gap-1.5 text-xs font-mono font-bold tracking-tight cursor-pointer" title="Copy T-Shirt SVG Design">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                  COPY DESIGN
                </button>
                <button class="detail-paste-btn px-3 py-1.5 rounded-lg bg-black/80 hover:bg-[#0E45EB] text-white border border-white/10 transition-colors flex items-center gap-1.5 text-xs font-mono font-bold tracking-tight cursor-pointer" title="Paste Custom Image from Clipboard">
                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clipboard-paste"><path d="M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3a1 1 0 0 0-1-1Z"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
                  PASTE DESIGN
                </button>
              </div>

              <!-- Direct dynamic vector rendering -->
              <div class="w-11/12 h-11/12 flex items-center justify-center relative z-10" id="detail-svg-container">
                ${renderTShirtSVG(selectedColor.hex, product.images[0], { width: '100%', height: '100%', allOverPrint: product.allOverPrint, ...(product.options || {}) })}
              </div>
              
              <!-- Magnifier status indicator -->
              <div class="absolute bottom-4 right-4 pointer-events-none px-2.5 py-1 rounded bg-black/60 border border-white/10 text-[9px] font-mono uppercase tracking-widest text-gray-400">
                Hover to magnify fabric
              </div>
            </div>

            <!-- Thumbnail Selector Gallery (Switches front design or related views) -->
            <div class="grid grid-cols-4 gap-4">
              <button class="aspect-square rounded-xl border-2 border-[#0E45EB] bg-white/[0.01] p-2 flex items-center justify-center overflow-hidden transition-all duration-300 transform scale-100" id="thumb-main">
                ${renderTShirtSVG(selectedColor.hex, product.images[0], { width: '80%', height: '80%', showShadow: false, interactive: false, allOverPrint: product.allOverPrint })}
              </button>
              <button class="aspect-square rounded-xl border border-white/5 bg-white/[0.01] p-2 flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity" id="thumb-pocket">
                <!-- Mini mock showing pocket if available, else alternative design -->
                ${renderTShirtSVG(selectedColor.hex, 'pocket_lock', { width: '80%', height: '80%', showShadow: false, interactive: false })}
              </button>
              <button class="aspect-square rounded-xl border border-white/5 bg-white/[0.01] p-2 flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity" id="thumb-seal">
                ${renderTShirtSVG(selectedColor.hex, 'heritage_seal', { width: '80%', height: '80%', showShadow: false, interactive: false })}
              </button>
              <button class="aspect-square rounded-xl border border-white/5 bg-white/[0.01] p-2 flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity" id="thumb-vortex">
                ${renderTShirtSVG(selectedColor.hex, 'vortex_graphic', { width: '80%', height: '80%', showShadow: false, interactive: false })}
              </button>
            </div>
          </div>

          <!-- Product Specifications Copy Columns -->
          <div class="lg:col-span-6 space-y-8">
            
            <!-- Metadata -->
            <div class="space-y-2">
              <div class="flex items-center justify-between">
                <span class="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs font-mono font-semibold text-gray-400 uppercase tracking-widest">
                  ${product.brand}
                </span>
                
                <!-- Stock status dynamic lights -->
                <div class="flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span class="text-xs font-mono text-green-400 font-semibold">IN STOCK (${product.stock} UNITS)</span>
                </div>
              </div>

              <h1 class="font-display font-bold text-3xl sm:text-4xl text-white tracking-tight leading-none">
                ${product.name}
              </h1>

              <!-- Stars + reviews count links -->
              <div class="flex items-center gap-2 text-sm text-amber-500 font-sans">
                <div class="flex">★★★★★</div>
                <span class="text-gray-400 font-medium text-xs">(${product.reviewsList.length} verified ratings)</span>
              </div>
            </div>

            <!-- Prices -->
            <div class="flex items-baseline gap-4 py-4 border-y border-white/5">
              <span class="font-display font-bold text-3xl text-white">৳${finalPrice.toFixed(2)}</span>
              ${hasDiscount ? `
                <span class="font-sans text-lg text-gray-500 line-through">৳${product.price.toFixed(2)}</span>
                <span class="px-2.5 py-1 rounded bg-red-950 border border-red-800 text-red-400 text-xs font-mono font-bold uppercase tracking-wider">
                  SAVE ${product.discount}% OFF
                </span>
              ` : ''}
            </div>

            <!-- Color Selector (Dynamic) -->
            <div class="space-y-3">
              <div class="flex justify-between items-baseline">
                <h4 class="font-display text-sm font-semibold tracking-wider text-white uppercase">COLOR: <span class="text-gray-400 font-sans font-normal" id="selected-color-label">${selectedColor.name}</span></h4>
              </div>
              <div class="flex gap-3">
                ${product.colors.map(col => `
                  <button class="detail-color-btn w-9 h-9 rounded-full border-2 transition-all relative ${col.name === selectedColor.name ? 'border-[#0E45EB] scale-110 shadow-[0_0_15px_rgba(14,69,235,0.5)]' : 'border-transparent hover:scale-105'}" style="background-color: ${col.hex}" data-color-name="${col.name}" title="${col.name}">
                    ${col.name === selectedColor.name ? `<span class="absolute inset-0 m-auto w-2 h-2 rounded-full bg-white shadow-md"></span>` : ''}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Size Selector -->
            <div class="space-y-3">
              <h4 class="font-display text-sm font-semibold tracking-wider text-white uppercase">SIZE: <span class="text-gray-400 font-sans font-normal">${selectedSize}</span></h4>
              <div class="flex gap-2">
                ${product.sizes.map(sz => `
                  <button class="detail-size-btn px-4 py-2.5 rounded-xl border text-xs font-bold font-mono tracking-wider transition-all ${sz === selectedSize ? 'border-[#0E45EB] bg-[#0E45EB]/10 text-[#0E45EB] shadow-[0_0_15px_rgba(14,69,235,0.1)]' : 'border-white/5 bg-white/[0.01] text-gray-400 hover:border-white/25 hover:text-white'}" data-size="${sz}">
                    ${sz}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Quantity Selector & Actions block -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-4">
              
              <!-- Quantity Stepper -->
              <div class="sm:col-span-4 flex items-center justify-between border border-white/10 rounded-xl bg-white/[0.01] p-1 h-[52px]">
                <button id="qty-dec" class="w-10 h-10 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white flex items-center justify-center font-bold text-lg">-</button>
                <span id="qty-value" class="font-mono text-sm text-white font-semibold">${selectedQty}</span>
                <button id="qty-inc" class="w-10 h-10 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white flex items-center justify-center font-bold text-lg">+</button>
              </div>

              <!-- Main Add To Cart CTA -->
              <button id="detail-add-to-cart" class="sm:col-span-6 w-full h-[52px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/12 font-display text-sm font-semibold tracking-wider text-white transition-all flex items-center justify-center gap-2.5 uppercase">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shopping-cart"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                ADD TO CART
              </button>

              <!-- Wishlist toggler button icon -->
              <button id="detail-fav-toggle" class="sm:col-span-2 w-full h-[52px] rounded-xl border ${isFav ? 'border-red-500 text-red-500 bg-red-950/10' : 'border-white/10 text-gray-400 hover:text-white hover:border-white/20'} transition-all flex items-center justify-center" title="Toggle Wishlist">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heart"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              </button>
            </div>

            <!-- BUY NOW Button -->
            <button id="detail-buy-now" class="w-full h-[52px] rounded-xl bg-[#0E45EB] hover:bg-[#0832B5] font-display text-sm font-semibold tracking-wider text-white shadow-[0_0_20px_rgba(14,69,235,0.3)] hover:shadow-[0_0_30px_rgba(14,69,235,0.5)] hover:scale-[1.01] transition-all flex items-center justify-center gap-2.5 uppercase cursor-pointer">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-zap"><polyline points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
              BUY NOW
            </button>

            <!-- Standard Shipping notes -->
            <div class="glass-panel p-5 rounded-2xl border border-white/5 space-y-3 text-xs text-gray-400 font-sans leading-relaxed">
              <div class="flex items-center gap-2.5 text-white font-medium font-display uppercase tracking-wider text-[10px]">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="16" height="11" x="2" y="9" rx="2"/><path d="M20 11.5a4.5 4.5 0 0 1 .5 8.5"/><path d="M16 11h4l3 3v5h-4"/><circle cx="7.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                Premium Dispatch Guarantee
              </div>
              <p>Enjoy complimentary shipping on all orders over ৳1500. Every parcel is packaged inside our signature luxury structured craft boxes. Delivery dispatched within 24 hours.</p>
            </div>

          </div>
        </div>

        <!-- Dynamic description / specifications tab system -->
        <div class="mb-20 border border-white/5 bg-white/[0.01] rounded-2xl overflow-hidden shadow-xl">
          <!-- Headers tab buttons -->
          <div class="flex border-b border-white/5 bg-black/40 font-display text-sm font-semibold tracking-wider">
            <button class="tab-btn px-6 py-4 border-b-2 transition-all ${activeTab === 'description' ? 'border-[#0E45EB] text-white bg-white/[0.02]' : 'border-transparent text-gray-500 hover:text-white'}" data-tab="description">
              DESCRIPTION
            </button>
            <button class="tab-btn px-6 py-4 border-b-2 transition-all ${activeTab === 'specifications' ? 'border-[#0E45EB] text-white bg-white/[0.02]' : 'border-transparent text-gray-500 hover:text-white'}" data-tab="specifications">
              SPECIFICATIONS
            </button>
            <button class="tab-btn px-6 py-4 border-b-2 transition-all ${activeTab === 'reviews' ? 'border-[#0E45EB] text-white bg-white/[0.02]' : 'border-transparent text-gray-500 hover:text-white'}" data-tab="reviews">
              REVIEWS (${product.reviewsList.length})
            </button>
          </div>

          <!-- Dynamic Panel content -->
          <div class="p-8 min-h-[160px]">
            ${activeTab === 'description' ? `
              <div class="space-y-4 max-w-3xl leading-relaxed text-gray-300 font-sans text-sm animate-fade-in">
                <p class="font-medium text-white text-base font-display">${product.name} is a cornerstone architectural garment, engineered with direct input from leading tactile material technicians.</p>
                <p>${product.description}</p>
                <p>Designed for multi-scenario comfort. Whether layered under formal structured tailoring or worn bare, the custom heavy long-staple fibers maintain shape memory, remaining clean and wrinkle-free across long days of movement.</p>
              </div>
            ` : ''}

            ${activeTab === 'specifications' ? `
              <div class="max-w-2xl divide-y divide-white/5 font-sans text-sm animate-fade-in">
                ${Object.entries(product.specifications).map(([key, val]) => `
                  <div class="grid grid-cols-3 py-3.5">
                    <span class="text-gray-500 font-medium">${key}</span>
                    <span class="text-white col-span-2">${val}</span>
                  </div>
                `).join('')}
              </div>
            ` : ''}

            ${activeTab === 'reviews' ? `
              <div class="space-y-8 animate-fade-in">
                
                <!-- Write a review collapsible form -->
                <div class="glass-panel p-6 rounded-xl border border-white/5 space-y-4 max-w-2xl">
                  <h4 class="font-display text-sm font-semibold text-white uppercase tracking-wider">Leave Verified Feedback</h4>
                  <form id="write-review-form" class="space-y-4 font-sans text-sm">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label class="block text-xs text-gray-400 mb-1.5 font-medium">Your Name / Pseudonym</label>
                        <input type="text" id="rev-author" placeholder="e.g. Liam K." required class="w-full px-3.5 py-2 rounded-lg bg-[#030712] border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
                      </div>
                      <div>
                        <label class="block text-xs text-gray-400 mb-1.5 font-medium">Review Rating</label>
                        <select id="rev-rating" class="w-full px-3.5 py-2.5 rounded-lg bg-[#030712] border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]">
                          <option value="5">5 Stars (Excellent Fit)</option>
                          <option value="4">4 Stars (Good Fit)</option>
                          <option value="3">3 Stars (Regular Fit)</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label class="block text-xs text-gray-400 mb-1.5 font-medium">Review Title</label>
                      <input type="text" id="rev-title" placeholder="e.g. Exceptional neck collar durability" required class="w-full px-3.5 py-2 rounded-lg bg-[#030712] border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
                    </div>
                    <div>
                      <label class="block text-xs text-gray-400 mb-1.5 font-medium">Detailed Comments</label>
                      <textarea id="rev-comment" rows="3" placeholder="Describe the GSM weight feel, fit, drape, and care outcomes..." required class="w-full px-3.5 py-2 rounded-lg bg-[#030712] border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]"></textarea>
                    </div>
                    <button type="submit" class="px-5 py-2.5 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-semibold tracking-wider text-white uppercase transition-colors">
                      POST REVIEW
                    </button>
                  </form>
                </div>

                <!-- Reviews Listing -->
                <div class="space-y-6 max-w-3xl">
                  ${product.reviewsList.map(rev => `
                    <div class="border-b border-white/5 pb-6 space-y-2 font-sans text-sm">
                      <div class="flex items-center justify-between">
                        <span class="text-white font-semibold font-display">${rev.author}</span>
                        <span class="text-xs text-gray-500 font-mono">${rev.date}</span>
                      </div>
                      <div class="flex text-amber-500 text-xs">
                        ${'★'.repeat(rev.rating)}
                      </div>
                      <h5 class="text-white font-medium font-display">${rev.title}</h5>
                      <p class="text-gray-400 leading-relaxed italic">"${rev.comment}"</p>
                    </div>
                  `).join('')}
                </div>

              </div>
            ` : ''}
          </div>
        </div>

        <!-- Related products recommended section -->
        ${relatedProducts.length > 0 ? `
          <div class="space-y-8 animate-fade-in">
            <div class="space-y-1">
              <h2 class="font-display font-bold text-xl sm:text-2xl text-white uppercase tracking-tight">RECOMMENDED Blueprints</h2>
              <p class="text-gray-500 text-xs sm:text-sm">Matching structural concepts you might also interest.</p>
            </div>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              ${relatedProducts.map(rel => {
                const isFavRel = isInWishlist(rel.id);
                const priceRel = rel.price * (1 - rel.discount / 100);

                return `
                  <div class="glass-card overflow-hidden group flex flex-col justify-between">
                    <div class="p-5">
                      <a href="#/product/${rel.slug}" class="block aspect-square w-full rounded-xl bg-white/[0.01] border border-white/5 p-4 flex items-center justify-center relative overflow-hidden">
                        <div class="zoom-container w-4/5 h-4/5 flex items-center justify-center">
                          ${renderTShirtSVG(rel.colors[0].hex, rel.images[0], { width: '100%', height: '100%', allOverPrint: rel.allOverPrint })}
                        </div>
                      </a>
                      <div class="mt-4 space-y-1">
                        <p class="text-[9px] text-gray-500 uppercase tracking-widest font-mono font-medium">${rel.brand}</p>
                        <h4 class="font-display font-semibold text-sm text-white group-hover:text-[#0E45EB] transition-colors">
                          <a href="#/product/${rel.slug}">${rel.name}</a>
                        </h4>
                        <p class="font-display font-bold text-sm text-white">৳${priceRel.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}

      </section>
    `;

    hookEvents();
  }

  function hookEvents() {
    // Zoom/Magnify Calculation Engine
    const zoomBox = container.querySelector('#detail-zoom-box');
    const svgEl = container.querySelector('#detail-svg-container svg');
    
    if (zoomBox && svgEl) {
      zoomBox.addEventListener('mousemove', (e) => {
        const rect = zoomBox.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        svgEl.style.transformOrigin = `${x}% ${y}%`;
        svgEl.style.transform = 'scale(1.8)';
        svgEl.style.transition = 'transform 0.05s ease-out';
      });
      
      zoomBox.addEventListener('mouseleave', () => {
        svgEl.style.transform = 'scale(1)';
        svgEl.style.transformOrigin = 'center center';
        svgEl.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
      });
    }

    // Thumbnail switches (re-renders main canvas design)
    const setThumbnailDesign = (type, btnId) => {
      const containerSvg = container.querySelector('#detail-svg-container');
      if (containerSvg) {
        containerSvg.innerHTML = renderTShirtSVG(selectedColor.hex, type, { width: '100%', height: '100%', allOverPrint: (type === product.images[0]) ? product.allOverPrint : false });
      }
      // re-highlight borders
      ['thumb-main', 'thumb-pocket', 'thumb-seal', 'thumb-vortex'].forEach(id => {
        const btn = container.querySelector(`#${id}`);
        if (btn) {
          if (id === btnId) {
            btn.className = "aspect-square rounded-xl border-2 border-[#0E45EB] bg-white/[0.01] p-2 flex items-center justify-center overflow-hidden transition-all duration-300 transform scale-100";
          } else {
            btn.className = "aspect-square rounded-xl border border-white/5 bg-white/[0.01] p-2 flex items-center justify-center opacity-50 hover:opacity-100 transition-opacity";
          }
        }
      });
    };

    const tMain = container.querySelector('#thumb-main');
    if (tMain) tMain.onclick = () => setThumbnailDesign(product.images[0], 'thumb-main');
    
    const tPocket = container.querySelector('#thumb-pocket');
    if (tPocket) tPocket.onclick = () => setThumbnailDesign('pocket_lock', 'thumb-pocket');
    
    const tSeal = container.querySelector('#thumb-seal');
    if (tSeal) tSeal.onclick = () => setThumbnailDesign('heritage_seal', 'thumb-seal');
    
    const tVortex = container.querySelector('#thumb-vortex');
    if (tVortex) tVortex.onclick = () => setThumbnailDesign('vortex_graphic', 'thumb-vortex');

    // Color buttons switches
    container.querySelectorAll('.detail-color-btn').forEach(btn => {
      btn.onclick = () => {
        const colName = btn.getAttribute('data-color-name');
        selectedColor = product.colors.find(c => c.name === colName);
        
        // Re-render thumbnail icons and main vector
        const svgContainer = container.querySelector('#detail-svg-container');
        if (svgContainer) {
          svgContainer.innerHTML = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '100%', height: '100%', allOverPrint: product.allOverPrint });
        }
        
        // Update Thumbnail SVG templates dynamically to match selected color
        const mainThumb = container.querySelector('#thumb-main');
        if (mainThumb) mainThumb.innerHTML = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '80%', height: '80%', showShadow: false, interactive: false, allOverPrint: product.allOverPrint });
        
        const pocketThumb = container.querySelector('#thumb-pocket');
        if (pocketThumb) pocketThumb.innerHTML = renderTShirtSVG(selectedColor.hex, 'pocket_lock', { width: '80%', height: '80%', showShadow: false, interactive: false });
        
        const sealThumb = container.querySelector('#thumb-seal');
        if (sealThumb) sealThumb.innerHTML = renderTShirtSVG(selectedColor.hex, 'heritage_seal', { width: '80%', height: '80%', showShadow: false, interactive: false });
        
        const vortexThumb = container.querySelector('#thumb-vortex');
        if (vortexThumb) vortexThumb.innerHTML = renderTShirtSVG(selectedColor.hex, 'vortex_graphic', { width: '80%', height: '80%', showShadow: false, interactive: false });

        // Update Labels
        const colLabel = container.querySelector('#selected-color-label');
        if (colLabel) colLabel.textContent = selectedColor.name;

        // Re-render button outlines
        container.querySelectorAll('.detail-color-btn').forEach(b => {
          const isSelected = b.getAttribute('data-color-name') === selectedColor.name;
          b.className = `detail-color-btn w-9 h-9 rounded-full border-2 transition-all relative ${isSelected ? 'border-[#0E45EB] scale-110 shadow-[0_0_15px_rgba(14,69,235,0.5)]' : 'border-transparent hover:scale-105'}`;
          b.innerHTML = isSelected ? `<span class="absolute inset-0 m-auto w-2 h-2 rounded-full bg-white shadow-md"></span>` : '';
        });
      };
    });

    // Size buttons switches
    container.querySelectorAll('.detail-size-btn').forEach(btn => {
      btn.onclick = () => {
        selectedSize = btn.getAttribute('data-size');
        container.querySelectorAll('.detail-size-btn').forEach(b => {
          b.className = `detail-size-btn px-4 py-2.5 rounded-xl border text-xs font-bold font-mono tracking-wider transition-all ${b.getAttribute('data-size') === selectedSize ? 'border-[#0E45EB] bg-[#0E45EB]/10 text-[#0E45EB] shadow-[0_0_15px_rgba(14,69,235,0.1)]' : 'border-white/5 bg-white/[0.01] text-gray-400 hover:border-white/25 hover:text-white'}`;
        });
      };
    });

    // Quantity selectors
    const qValue = container.querySelector('#qty-value');
    const qInc = container.querySelector('#qty-inc');
    const qDec = container.querySelector('#qty-dec');

    if (qInc && qDec && qValue) {
      qInc.onclick = () => {
        if (selectedQty < product.stock) {
          selectedQty++;
          qValue.textContent = selectedQty;
        } else {
          showToast(`Cannot exceed maximum warehouse stock (${product.stock} units)`);
        }
      };
      qDec.onclick = () => {
        if (selectedQty > 1) {
          selectedQty--;
          qValue.textContent = selectedQty;
        }
      };
    }

    // Add To Cart triggers
    const addBtn = container.querySelector('#detail-add-to-cart');
    if (addBtn) {
      addBtn.onclick = () => {
        addToCart(product, selectedColor.name, selectedSize, selectedQty);
        showToast(`Successfully added cart: ${product.name} x${selectedQty} (${selectedSize}/${selectedColor.name})`);
      };
    }

    // Buy Now triggers
    const buyBtn = container.querySelector('#detail-buy-now');
    if (buyBtn) {
      buyBtn.onclick = () => {
        addToCart(product, selectedColor.name, selectedSize, selectedQty);
        showToast(`Proceeding to checkout with: ${product.name} x${selectedQty}`);
        window.location.hash = '#/checkout';
      };
    }

    // Fav button triggers
    const favBtn = container.querySelector('#detail-fav-toggle');
    if (favBtn) {
      favBtn.onclick = () => {
        const added = toggleWishlist(product);
        if (added) {
          favBtn.className = "sm:col-span-2 w-full h-[52px] rounded-xl border border-red-500 text-red-500 bg-red-950/10 transition-all flex items-center justify-center";
          favBtn.querySelector('svg').setAttribute('fill', 'currentColor');
          showToast(`Added to Wishlist: ${product.name}`);
        } else {
          favBtn.className = "sm:col-span-2 w-full h-[52px] rounded-xl border border-white/10 text-gray-400 hover:text-white hover:border-white/20 transition-all flex items-center justify-center";
          favBtn.querySelector('svg').setAttribute('fill', 'none');
          showToast(`Removed from Wishlist: ${product.name}`);
        }
      };
    }

    // Tabs clicks switcher
    container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.onclick = () => {
        activeTab = btn.getAttribute('data-tab');
        renderPage();
      };
    });

    // Review Form Submission
    const reviewForm = container.querySelector('#write-review-form');
    if (reviewForm) {
      reviewForm.onsubmit = (e) => {
        e.preventDefault();
        const author = container.querySelector('#rev-author').value;
        const rating = parseInt(container.querySelector('#rev-rating').value);
        const title = container.querySelector('#rev-title').value;
        const comment = container.querySelector('#rev-comment').value;

        const date = new Date().toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });

        // Insert new review at beginning
        product.reviewsList.unshift({ author, rating, date, title, comment });
        showToast('Thank you! Your verified product review has been submitted.');
        activeTab = 'reviews';
        renderPage();
      };
    }

    // Copy design details trigger
    const copyBtn = container.querySelector('.detail-copy-btn');
    if (copyBtn) {
      copyBtn.onclick = () => {
        const svgMarkup = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '100%', height: '100%', interactive: false, allOverPrint: product.allOverPrint });
        navigator.clipboard.writeText(svgMarkup).then(() => {
          showToast(`Copied ${product.name} Design (SVG) to clipboard!`);
        }).catch(() => {
          showToast(`Unable to copy automatically. Please try again or paste directly.`);
        });
      };
    }

    // Paste design details trigger
    const pasteBtn = container.querySelector('.detail-paste-btn');
    if (pasteBtn) {
      pasteBtn.onclick = () => {
        if (navigator.clipboard && navigator.clipboard.read) {
          navigator.clipboard.read().then(async (items) => {
            for (const item of items) {
              for (const type of item.types) {
                if (type.startsWith('image/')) {
                  const blob = await item.getType(type);
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    product.images[0] = event.target.result;
                    const svgContainer = container.querySelector('#detail-svg-container');
                    if (svgContainer) {
                      svgContainer.innerHTML = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '100%', height: '100%', allOverPrint: product.allOverPrint });
                    }
                    const mainThumb = container.querySelector('#thumb-main');
                    if (mainThumb) {
                      mainThumb.innerHTML = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '80%', height: '80%', showShadow: false, interactive: false, allOverPrint: product.allOverPrint });
                    }
                    showToast(`Custom graphic pasted onto T-Shirt!`);
                  };
                  reader.readAsDataURL(blob);
                  return;
                }
              }
            }
            const text = await navigator.clipboard.readText();
            if (text && (text.startsWith('http') || text.startsWith('data:') || text.includes('/'))) {
              product.images[0] = text.trim();
              const svgContainer = container.querySelector('#detail-svg-container');
              if (svgContainer) {
                svgContainer.innerHTML = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '100%', height: '100%', allOverPrint: product.allOverPrint });
              }
              const mainThumb = container.querySelector('#thumb-main');
              if (mainThumb) {
                mainThumb.innerHTML = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '80%', height: '80%', showShadow: false, interactive: false, allOverPrint: product.allOverPrint });
              }
              showToast(`Pasted custom graphic URL onto T-Shirt!`);
            } else {
              showPasteModal(product, (imgSrc, allOver) => {
                const svgContainer = container.querySelector('#detail-svg-container');
                if (svgContainer) {
                  svgContainer.innerHTML = renderTShirtSVG(selectedColor.hex, imgSrc, { width: '100%', height: '100%', allOverPrint: allOver });
                }
                const mainThumb = container.querySelector('#thumb-main');
                if (mainThumb) {
                  mainThumb.innerHTML = renderTShirtSVG(selectedColor.hex, imgSrc, { width: '80%', height: '80%', showShadow: false, interactive: false, allOverPrint: allOver });
                }
              }, showToast);
            }
          }).catch(() => {
            showPasteModal(product, (imgSrc, allOver) => {
              const svgContainer = container.querySelector('#detail-svg-container');
              if (svgContainer) {
                svgContainer.innerHTML = renderTShirtSVG(selectedColor.hex, imgSrc, { width: '100%', height: '100%', allOverPrint: allOver });
              }
              const mainThumb = container.querySelector('#thumb-main');
              if (mainThumb) {
                mainThumb.innerHTML = renderTShirtSVG(selectedColor.hex, imgSrc, { width: '80%', height: '80%', showShadow: false, interactive: false, allOverPrint: allOver });
              }
            }, showToast);
          });
        } else {
          showPasteModal(product, (imgSrc, allOver) => {
            const svgContainer = container.querySelector('#detail-svg-container');
            if (svgContainer) {
              svgContainer.innerHTML = renderTShirtSVG(selectedColor.hex, imgSrc, { width: '100%', height: '100%', allOverPrint: allOver });
            }
            const mainThumb = container.querySelector('#thumb-main');
            if (mainThumb) {
              mainThumb.innerHTML = renderTShirtSVG(selectedColor.hex, imgSrc, { width: '80%', height: '80%', showShadow: false, interactive: false, allOverPrint: allOver });
            }
          }, showToast);
        }
      };
    }
  }

  // Initial Run
  renderPage();
}

function showPasteModal(product, callback, showToast) {
  let isAllOverSelected = false;
  const modal = document.createElement('div');
  modal.id = 'paste-modal';
  modal.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md transition-opacity duration-300 p-4';
  modal.innerHTML = `
    <div class="glass-card w-full max-w-md p-6 border border-white/12 space-y-5 animate-fade-in text-left">
      <div class="flex justify-between items-center">
        <h3 class="font-display font-bold text-lg text-white uppercase tracking-wider">Customize ${product.name}</h3>
        <button id="close-paste-modal" class="p-1.5 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <p class="text-xs text-gray-400 font-sans leading-relaxed">
        Upload or paste a graphic to customize the T-shirt. You can choose to place it as a centered chest graphic, or as a seamless **All-Over Print** inside the fabric path.
      </p>

      <!-- Print Style Selection -->
      <div class="space-y-2">
        <label class="block text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">Print Placement</label>
        <div class="grid grid-cols-2 gap-3">
          <button type="button" id="style-centered-btn" class="px-3 py-2.5 rounded-lg border border-[#0E45EB] bg-[#0E45EB]/10 text-white text-[10px] font-bold font-display flex flex-col items-center gap-1.5 transition-all uppercase tracking-wider">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><rect width="8" height="8" x="8" y="8" rx="1"/></svg>
            Centered Print
          </button>
          <button type="button" id="style-allover-btn" class="px-3 py-2.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/[0.01] hover:bg-white/[0.03] text-gray-400 hover:text-white text-[10px] font-bold font-display flex flex-col items-center gap-1.5 transition-all uppercase tracking-wider">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 3l18 18M3 21L21 3"/></svg>
            All-Over Print
          </button>
        </div>
      </div>

      <!-- URL Input -->
      <div class="space-y-2">
        <label class="block text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">Image URL / base64 Data</label>
        <div class="flex gap-2">
          <input type="text" id="paste-url-input" placeholder="e.g. https://images.unsplash.com/photo-..." class="flex-1 px-3 py-2 rounded-lg bg-[#050505] border border-white/12 text-xs text-white focus:outline-none focus:border-[#0E45EB]" />
          <button id="paste-apply-url-btn" class="px-4 py-2 bg-[#0E45EB] hover:bg-[#0832B5] text-xs font-bold font-display rounded-lg text-white transition-colors">APPLY</button>
        </div>
      </div>

      <div class="relative py-2 flex items-center justify-center">
        <span class="absolute w-full h-px bg-white/10"></span>
        <span class="relative px-3 bg-[#0a0a0a] text-[9px] font-mono text-white/40 uppercase tracking-widest">OR</span>
      </div>

      <!-- Drag / Paste Dropzone -->
      <div id="paste-dropzone" class="border-2 border-dashed border-white/12 hover:border-[#0E45EB] bg-white/[0.01] hover:bg-white/[0.03] transition-all rounded-xl p-6 text-center cursor-pointer space-y-2.5 relative">
        <div class="flex justify-center text-gray-400">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
        </div>
        <div class="space-y-1">
          <p class="text-xs text-white font-medium">Click here &amp; press <kbd class="px-1.5 py-0.5 rounded bg-white/10 font-mono text-[10px]">Ctrl + V</kbd> to Paste Image</p>
          <p class="text-[10px] text-gray-500">Supports direct PNG, JPG, or SVG clipboard pastes</p>
        </div>
        <!-- Hidden editable div to capture native paste events -->
        <div id="paste-capture-area" contenteditable="true" class="absolute inset-0 opacity-0 pointer-events-auto cursor-pointer focus:outline-none" style="width: 100%; height: 100%;"></div>
      </div>

      <div class="flex justify-end pt-2">
        <button id="cancel-paste-modal" class="px-4 py-2 text-xs font-bold font-display text-gray-400 hover:text-white transition-colors uppercase">Cancel</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const close = () => {
    modal.classList.add('opacity-0');
    setTimeout(() => modal.remove(), 300);
  };

  modal.querySelector('#close-paste-modal').onclick = close;
  modal.querySelector('#cancel-paste-modal').onclick = close;

  const styleCenteredBtn = modal.querySelector('#style-centered-btn');
  const styleAlloverBtn = modal.querySelector('#style-allover-btn');

  styleCenteredBtn.onclick = () => {
    isAllOverSelected = false;
    styleCenteredBtn.className = 'px-3 py-2.5 rounded-lg border border-[#0E45EB] bg-[#0E45EB]/10 text-white text-[10px] font-bold font-display flex flex-col items-center gap-1.5 transition-all uppercase tracking-wider';
    styleAlloverBtn.className = 'px-3 py-2.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/[0.01] hover:bg-white/[0.03] text-gray-400 hover:text-white text-[10px] font-bold font-display flex flex-col items-center gap-1.5 transition-all uppercase tracking-wider';
  };

  styleAlloverBtn.onclick = () => {
    isAllOverSelected = true;
    styleAlloverBtn.className = 'px-3 py-2.5 rounded-lg border border-[#0E45EB] bg-[#0E45EB]/10 text-white text-[10px] font-bold font-display flex flex-col items-center gap-1.5 transition-all uppercase tracking-wider';
    styleCenteredBtn.className = 'px-3 py-2.5 rounded-lg border border-white/10 hover:border-white/20 bg-white/[0.01] hover:bg-white/[0.03] text-gray-400 hover:text-white text-[10px] font-bold font-display flex flex-col items-center gap-1.5 transition-all uppercase tracking-wider';
  };

  const urlInput = modal.querySelector('#paste-url-input');
  const applyUrl = modal.querySelector('#paste-apply-url-btn');

  const applyCustomImage = (imgSrc) => {
    product.images[0] = imgSrc;
    product.allOverPrint = isAllOverSelected;
    close();
    if (callback) callback(imgSrc, isAllOverSelected);
  };

  applyUrl.onclick = () => {
    const val = urlInput.value.trim();
    if (val) {
      applyCustomImage(val);
    } else {
      showToast("Please enter a valid image URL first.");
    }
  };

  const captureArea = modal.querySelector('#paste-capture-area');
  if (captureArea) {
    const dropzone = modal.querySelector('#paste-dropzone');
    dropzone.onclick = () => captureArea.focus();
    
    captureArea.onpaste = (e) => {
      e.preventDefault();
      const items = (e.clipboardData || e.originalEvent.clipboardData).items;
      for (const item of items) {
        if (item.type.indexOf('image') === 0) {
          const blob = item.getAsFile();
          const reader = new FileReader();
          reader.onload = (event) => {
            applyCustomImage(event.target.result);
          };
          reader.readAsDataURL(blob);
          return;
        }
      }
      const text = e.clipboardData.getData('text');
      if (text && (text.startsWith('http') || text.startsWith('data:') || text.includes('/'))) {
        applyCustomImage(text.trim());
      } else {
        showToast("No image or image URL detected in pasted content.");
      }
    };
  }
}
