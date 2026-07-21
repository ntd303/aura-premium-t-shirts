import { renderTShirtSVG } from '../tshirt-renderer.js';
import { toggleWishlist, isInWishlist, addToCart } from '../cart-state.js';

export function renderHome(container, products, showToast) {
  const featuredProducts = products.filter(p => p.featured).slice(0, 3);
  const bestSellers = products.filter(p => p.bestseller).slice(0, 3);
  const newArrivals = products.slice(0, 3);

  const settings = window.storeSettings || {
    storeName: "AURA",
    slogan: "Premium Engineered T-Shirts",
    storeDescription: "We do not just print t-shirts; we sculpt them. Experience heavy 240+ GSM textile structures engineered with Texas Organic Supima and circular mulberry silk."
  };

  const storeNameUpper = (settings.storeName || "AURA").toUpperCase();

  container.innerHTML = `
    <!-- Hero Banner Section -->
    <section class="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-[#050505] py-20 px-4">
      <div class="absolute inset-0 z-0">
        <div class="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-[#0E45EB] rounded-full filter blur-[150px] opacity-15 animate-pulse"></div>
        <div class="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-purple-600 rounded-full filter blur-[180px] opacity-10"></div>
      </div>

      <div class="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        <!-- Hero Text -->
        <div class="lg:col-span-7 space-y-8 text-center lg:text-left animate-fade-in">
          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/12 text-[10px] font-mono tracking-widest text-gray-300 uppercase">
            <span class="w-1.5 h-1.5 rounded-full bg-[#0E45EB] animate-pulse"></span>
            ${storeNameUpper} INC // ${settings.slogan ? settings.slogan.toUpperCase() : 'PREMIUM TEXTILE DROP 01'}
          </div>
          
          <h1 class="font-display font-black text-5xl sm:text-7xl lg:text-8xl tracking-tighter leading-[0.85] text-white uppercase">
            ENGINEERED<br/>
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-500">
              SILHOUETTE<span class="text-[#0E45EB]">.</span>
            </span>
          </h1>

          <p class="text-white/60 text-base sm:text-lg max-w-md leading-relaxed font-sans mx-auto lg:mx-0">
            ${settings.storeDescription || 'We do not just print t-shirts; we sculpt them. Experience heavy 240+ GSM textile structures engineered with Texas Organic Supima and circular mulberry silk.'}
          </p>

          <div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <a href="#/shop" class="w-full sm:w-auto px-8 py-4 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-bold tracking-wider text-white hover:scale-[1.02] transition-all text-center uppercase">
              Shop Drop 01
            </a>
            <a href="#/admin" class="w-full sm:w-auto px-8 py-4 rounded-lg bg-gradient-to-r from-[#0E45EB]/20 to-blue-950/40 hover:from-[#0E45EB]/30 hover:to-blue-900/50 border border-[#0E45EB]/20 font-display text-xs font-bold tracking-wider text-[#60A5FA] hover:scale-[1.02] transition-all text-center uppercase flex items-center justify-center gap-2">
              <span class="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
              ADMIN PANEL
            </a>
            <a href="#/about" class="w-full sm:w-auto px-8 py-4 rounded-lg bg-white/5 hover:bg-white/10 border border-white/12 font-display text-xs font-bold tracking-wider text-white hover:scale-[1.02] transition-all text-center uppercase">
              The Blueprint
            </a>
          </div>

          <!-- Hero Metrics -->
          <div class="grid grid-cols-3 gap-6 pt-8 max-w-md mx-auto lg:mx-0 border-t border-white/10 font-sans">
            <div>
              <p class="font-display font-black text-2xl sm:text-3xl text-white">240+</p>
              <p class="text-[10px] text-white/40 uppercase tracking-widest mt-1 font-mono font-semibold">GSM Weight</p>
            </div>
            <div>
              <p class="font-display font-black text-2xl sm:text-3xl text-white">100%</p>
              <p class="text-[10px] text-white/40 uppercase tracking-widest mt-1 font-mono font-semibold">Circular</p>
            </div>
            <div>
              <p class="font-display font-black text-2xl sm:text-3xl text-white">8K+</p>
              <p class="text-[10px] text-white/40 uppercase tracking-widest mt-1 font-mono font-semibold">Members</p>
            </div>
          </div>
        </div>

        <!-- Hero Graphic Hero Visualizer -->
        <div class="lg:col-span-5 flex justify-center lg:justify-end animate-fade-in relative py-12" style="animation-delay: 200ms;">
          <!-- Decorative rotated backplane matching editorial layout -->
          <div class="absolute inset-y-12 inset-x-4 w-11/12 h-11/12 bg-white/[0.01] border border-white/10 rounded-[32px] transform rotate-3 scale-95 pointer-events-none"></div>
          <div class="relative w-full max-w-[360px] aspect-[4/5] rounded-2xl bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-white/15 p-8 flex items-center justify-center shadow-2xl overflow-hidden group">
            <div class="absolute inset-0 bg-[#0E45EB]/5 mix-blend-overlay"></div>
            <div class="absolute w-48 h-64 bg-[#0E45EB]/10 blur-3xl rounded-full"></div>
            <!-- Live T-shirt widget -->
            <div class="w-full h-full relative z-10 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-2 flex items-center justify-center cursor-pointer">
              ${renderTShirtSVG('#0E45EB', 'signature_crown', { width: '85%', height: '85%', interactive: false })}
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- Categories Bento Section -->
    <section class="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/12 text-[9px] font-mono tracking-widest text-gray-400 uppercase">
          CATEGORIES
        </div>
        <h2 class="font-display font-black text-3xl sm:text-4xl tracking-tight text-white uppercase">CURATED STRUCTURES<span class="text-[#0E45EB]">.</span></h2>
        <p class="text-white/50 text-xs sm:text-sm font-sans">Find the exact tailoring aesthetic mapped to your standard uniform.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Minimalist -->
        <a href="#/shop?category=Minimalist" class="group relative overflow-hidden rounded-2xl border border-white/12 h-[300px] md:col-span-2 flex items-end p-8 bg-gradient-to-t from-black via-black/40 to-transparent">
          <div class="absolute inset-0 bg-[#0E45EB]/10 group-hover:opacity-100 opacity-0 transition-opacity duration-500"></div>
          <div class="absolute top-8 right-8 text-white/10 group-hover:text-white/30 transition-colors font-display font-black text-6xl select-none">01</div>
          <div class="relative z-10 space-y-2">
            <h3 class="font-display font-bold text-2xl text-white group-hover:text-[#0E45EB] transition-colors uppercase">MINIMALIST ESSENTIALS</h3>
            <p class="text-xs text-white/50 font-sans max-w-sm">Discrete detailing, clean crew necks, and solid luxury palettes.</p>
          </div>
        </a>

        <!-- Streetwear -->
        <a href="#/shop?category=Streetwear" class="group relative overflow-hidden rounded-2xl border border-white/12 h-[300px] flex items-end p-8 bg-gradient-to-t from-black via-black/40 to-transparent">
          <div class="absolute inset-0 bg-purple-600/10 group-hover:opacity-100 opacity-0 transition-opacity duration-500"></div>
          <div class="absolute top-8 right-8 text-white/10 group-hover:text-white/30 transition-colors font-display font-black text-6xl select-none">02</div>
          <div class="relative z-10 space-y-2">
            <h3 class="font-display font-bold text-xl text-white group-hover:text-purple-400 transition-colors uppercase">STREETWEAR</h3>
            <p class="text-xs text-white/50 font-sans">Boxy drop-shoulders and heavyweight tactile back graphics.</p>
          </div>
        </a>

        <!-- Performance -->
        <a href="#/shop?category=Performance" class="group relative overflow-hidden rounded-2xl border border-white/12 h-[300px] flex items-end p-8 bg-gradient-to-t from-black via-black/40 to-transparent">
          <div class="absolute inset-0 bg-green-600/10 group-hover:opacity-100 opacity-0 transition-opacity duration-500"></div>
          <div class="absolute top-8 right-8 text-white/10 group-hover:text-white/30 transition-colors font-display font-black text-6xl select-none">03</div>
          <div class="relative z-10 space-y-2">
            <h3 class="font-display font-bold text-xl text-white group-hover:text-green-400 transition-colors uppercase">PERFORMANCE</h3>
            <p class="text-xs text-white/50 font-sans">Aero-knit nylon compression cuts with silver anti-odor threads.</p>
          </div>
        </a>
      </div>
    </section>

    <!-- Featured Collection -->
    <section class="py-24 bg-white/[0.01] border-y border-white/12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between mb-12 border-b border-white/10 pb-6">
          <div class="space-y-2">
            <div class="text-[9px] font-mono tracking-widest text-[#0E45EB] uppercase font-bold">THE SIGNATURE BLUEPRINTS</div>
            <h2 class="font-display font-black text-2xl sm:text-4xl tracking-tight text-white uppercase">${storeNameUpper} SIGNATURE SERIES<span class="text-[#0E45EB]">.</span></h2>
          </div>
          <a href="#/shop" class="font-display text-xs font-bold tracking-widest text-[#0E45EB] hover:text-white transition-colors uppercase border-b border-[#0E45EB] pb-1">
            VIEW COLLECTION
          </a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          ${renderProductGrid(featuredProducts)}
        </div>
      </div>
    </section>

    <!-- Best Sellers -->
    <section class="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/12 text-[9px] font-mono tracking-widest text-gray-400 uppercase">
          COMMUNITY FAVORITES
        </div>
        <h2 class="font-display font-black text-3xl tracking-tight text-white uppercase">BEST SELLERS<span class="text-[#0E45EB]">.</span></h2>
        <p class="text-white/50 text-xs sm:text-sm font-sans mt-2">Voted most essential uniform foundations by our global member network.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        ${renderProductGrid(bestSellers)}
      </div>
    </section>

    <!-- Discount / Call-to-Action Banner -->
    <section class="py-16 bg-[#050505] border-y border-white/12 text-white relative overflow-hidden mb-20">
      <div class="absolute inset-0 opacity-[0.03] font-display font-black text-[180px] select-none whitespace-nowrap pointer-events-none -translate-y-12">
        AURA AURA AURA
      </div>
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
        <div class="space-y-3 text-center lg:text-left">
          <div class="inline-block px-3 py-1 rounded bg-white/5 border border-white/12 text-[9px] font-mono tracking-widest uppercase text-[#0E45EB] font-bold">MEMBER BONUS PRIVILEGE</div>
          <h3 class="font-display font-black text-2xl sm:text-3xl lg:text-4xl tracking-tight uppercase leading-none">FREE SHIPPING ON ORDERS OVER ৳1500<span class="text-[#0E45EB]">.</span></h3>
          <p class="text-white/60 text-xs sm:text-sm font-sans max-w-2xl">Applied automatically at active terminal checkout. No code required for verified members.</p>
        </div>
        <a href="#/shop" class="px-8 py-4 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] text-white font-display text-xs font-bold tracking-widest hover:scale-[1.02] transition-all whitespace-nowrap uppercase">
          Claim Your Sizes
        </a>
      </div>
    </section>

    <!-- New Arrivals -->
    <section class="py-24 bg-white/[0.01] border-t border-white/12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/12 text-[9px] font-mono tracking-widest text-gray-400 uppercase">
            RECENT RELEASES
          </div>
          <h2 class="font-display font-black text-3xl tracking-tight text-white uppercase">NEW ARRIVALS<span class="text-[#0E45EB]">.</span></h2>
          <p class="text-white/50 text-xs sm:text-sm font-sans mt-2">Fresh structural blueprints newly dispatched from our fabric mills.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          ${renderProductGrid(newArrivals)}
        </div>
      </div>
    </section>

    <!-- Customer Reviews Section -->
    <section class="py-24 border-t border-white/12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-16 space-y-3">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/12 text-[9px] font-mono tracking-widest text-gray-400 uppercase">
          AESTHETIC DEBATE
        </div>
        <h2 class="font-display font-black text-3xl tracking-tight text-white uppercase">MEMBER TESTIMONIALS<span class="text-[#0E45EB]">.</span></h2>
        <p class="text-white/50 text-xs sm:text-sm font-sans mt-2">Aesthetic proof from our global community of architects, programmers, and designers.</p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
        <!-- Card 1 -->
        <div class="glass-card p-8 flex flex-col justify-between h-64">
          <div class="space-y-4">
            <div class="flex text-amber-500 gap-1 text-sm">
              ★★★★★
            </div>
            <p class="text-gray-300 text-sm leading-relaxed font-sans italic">
              "The weight is truly incredible. After ten wash cycles, the structured neck collar has remained absolutely perfect. No sagging or fading. It flows like a custom structured blazer."
            </p>
          </div>
          <div class="flex items-center gap-3">
            <span class="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-display font-bold text-sm text-[#0E45EB] border border-white/10">JD</span>
            <div>
              <p class="font-display text-sm font-semibold text-white">Julian D.</p>
              <p class="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Senior Architect, Berlin</p>
            </div>
          </div>
        </div>

        <!-- Card 2 -->
        <div class="glass-card p-8 flex flex-col justify-between h-64">
          <div class="space-y-4">
            <div class="flex text-amber-500 gap-1 text-sm">
              ★★★★★
            </div>
            <p class="text-gray-300 text-sm leading-relaxed font-sans italic">
              "The Vortex Heavyweight fits beautifully boxy. It doesn't cling to the waist, providing a bold brutalist silhouette. The mulberry silk-supima blend is standard clothing magic."
            </p>
          </div>
          <div class="flex items-center gap-3">
            <span class="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-display font-bold text-sm text-[#0E45EB] border border-white/10">MK</span>
            <div>
              <p class="font-display text-sm font-semibold text-white">Marcus K.</p>
              <p class="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Creative Director, Tokyo</p>
            </div>
          </div>
        </div>

        <!-- Card 3 -->
        <div class="glass-card p-8 flex flex-col justify-between h-64">
          <div class="space-y-4">
            <div class="flex text-amber-500 gap-1 text-sm">
              ★★★★★
            </div>
            <p class="text-gray-300 text-sm leading-relaxed font-sans italic">
              "I run twice a day in the Kinetic performance series. The ventilation slots keep everything incredibly dry, and the silver threads genuinely block odors. An elite athletic asset."
            </p>
          </div>
          <div class="flex items-center gap-3">
            <span class="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center font-display font-bold text-sm text-[#0E45EB] border border-white/10">SL</span>
            <div>
              <p class="font-display text-sm font-semibold text-white">Sarah L.</p>
              <p class="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Ultra-marathoner, NYC</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  // Dynamic Grid Renderer helper function
  function renderProductGrid(pArray) {
    if (pArray.length === 0) return `<div class="col-span-full text-center text-gray-500 font-sans">No products available.</div>`;
    
    return pArray.map(p => {
      const activeColor = p.colors[0]; // default color
      const hasDiscount = p.discount > 0;
      const finalPrice = p.price * (1 - p.discount / 100);
      const isFav = isInWishlist(p.id);

      return `
        <div class="glass-card overflow-hidden group flex flex-col justify-between" data-product-id="${p.id}">
          <div class="p-6">
            
            <!-- Card Header Utilities -->
            <div class="flex items-center justify-between mb-4 relative z-10">
              <span class="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-[10px] font-mono tracking-widest uppercase text-gray-400">
                ${p.brand}
              </span>
              <button class="wishlist-toggle p-2 rounded-full hover:bg-white/5 transition-colors ${isFav ? 'text-red-500' : 'text-gray-400'}" data-id="${p.id}" title="Toggle Wishlist">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heart"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              </button>
            </div>

            <!-- Card Showcase Interactive -->
            <a href="#/product/${p.slug}" class="block aspect-square w-full rounded-xl bg-white/[0.01] border border-white/5 p-4 flex items-center justify-center relative overflow-hidden">
              <div class="absolute inset-0 bg-gradient-to-tr from-[#0E45EB]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div class="zoom-container w-4/5 h-4/5 flex items-center justify-center">
                <!-- Direct Vector rendering representing the product and selected color -->
                ${renderTShirtSVG(activeColor.hex, p.images[0], { width: '100%', height: '100%', allOverPrint: p.allOverPrint })}
              </div>
              
              <!-- Quick View Trigger Overlay -->
              <button class="quick-view-btn absolute bottom-4 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 translate-y-2 hover:translate-y-0 transition-all px-4 py-2 rounded-lg bg-black/80 hover:bg-[#0E45EB] text-xs font-semibold tracking-wider font-display text-white border border-white/10" data-id="${p.id}">
                QUICK VIEW
              </button>
            </a>

            <!-- Card Copy -->
            <div class="mt-6 space-y-1">
              <p class="text-[10px] text-gray-500 uppercase tracking-widest font-mono font-medium">${p.category}</p>
              <h3 class="font-display font-semibold text-lg text-white group-hover:text-[#0E45EB] transition-colors">
                <a href="#/product/${p.slug}">${p.name}</a>
              </h3>
              
              <!-- Rating -->
              <div class="flex items-center gap-1.5 text-xs text-amber-500 py-1 font-sans">
                <span>★★★★★</span>
                <span class="text-gray-500 text-[10px] mt-0.5">(4.9)</span>
              </div>

              <!-- Prices & Discounts -->
              <div class="flex items-center gap-3 pt-1">
                <span class="font-display font-bold text-base text-white">৳${finalPrice.toFixed(2)}</span>
                ${hasDiscount ? `
                  <span class="font-sans text-sm text-gray-500 line-through">৳${p.price.toFixed(2)}</span>
                  <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 border border-red-800 text-red-400">-${p.discount}%</span>
                ` : ''}
              </div>

              <!-- Available Colors Preview dots -->
              <div class="flex gap-1.5 pt-3">
                ${p.colors.map(col => `
                  <span class="w-3 h-3 rounded-full border border-white/20 block" style="background-color: ${col.hex}" title="${col.name}"></span>
                `).join('')}
              </div>

              <!-- Available Sizes preview pills -->
              <div class="flex gap-1 pt-2">
                ${p.sizes.map(sz => `
                  <span class="text-[9px] font-mono text-gray-500 px-1 border border-white/5 rounded bg-white/[0.01]" title="Size ${sz}">${sz}</span>
                `).join('')}
              </div>

            </div>
          </div>

          <!-- Bottom Actions -->
          <div class="p-6 pt-0 grid grid-cols-2 gap-2 mt-auto border-t border-white/5">
            <button class="add-to-cart-quick py-2.5 rounded-lg border border-[#0E45EB]/30 hover:border-[#0E45EB] bg-[#0E45EB]/10 hover:bg-[#0E45EB] text-xs font-semibold tracking-wider text-white transition-all font-display uppercase" data-id="${p.id}" data-color="${activeColor.name}" data-size="${p.sizes[0]}">
              ADD TO CART
            </button>
            <a href="#/product/${p.slug}" class="py-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold tracking-wider text-white hover:text-[#0E45EB] transition-all font-display text-center flex items-center justify-center uppercase border border-white/5">
              BUY NOW
            </a>
          </div>
        </div>
      `;
    }).join('');
  }

  // Hook interactive events for Home Page buttons
  hookHomeEvents(container, products, showToast);
}

function hookHomeEvents(container, products, showToast) {
  // Wishlist clicks
  container.querySelectorAll('.wishlist-toggle').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const pId = parseInt(btn.getAttribute('data-id'));
      const product = products.find(p => p.id === pId);
      if (product) {
        const added = toggleWishlist(product);
        if (added) {
          btn.classList.add('text-red-500');
          btn.classList.remove('text-gray-400');
          btn.querySelector('svg').setAttribute('fill', 'currentColor');
          showToast(`Added to Wishlist: ${product.name}`);
        } else {
          btn.classList.remove('text-red-500');
          btn.classList.add('text-gray-400');
          btn.querySelector('svg').setAttribute('fill', 'none');
          showToast(`Removed from Wishlist: ${product.name}`);
        }
      }
    });
  });

  // Add to cart quick button clicks
  container.querySelectorAll('.add-to-cart-quick').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const pId = parseInt(btn.getAttribute('data-id'));
      const color = btn.getAttribute('data-color');
      const size = btn.getAttribute('data-size');
      const product = products.find(p => p.id === pId);
      if (product) {
        addToCart(product, color, size, 1);
        showToast(`Added to cart: ${product.name} (${size}/${color})`);
      }
    });
  });

  // Quick view triggers
  container.querySelectorAll('.quick-view-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const pId = parseInt(btn.getAttribute('data-id'));
      window.dispatchEvent(new CustomEvent('open-quickview', { detail: pId }));
    });
  });

  // Newsletter Submission
  const newsletterForm = container.querySelector('#footer-newsletter');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      showToast(`Subscription successful! Private releases will be sent to ${input.value}`);
      input.value = '';
    });
  }
}
