import { renderTShirtSVG } from '../tshirt-renderer.js';
import { toggleWishlist, isInWishlist, addToCart, getWishlist } from '../cart-state.js';

export function renderShop(container, products, queryParams, showToast) {
  // Extract initial query/filter state from Hash URL
  const initCategory = queryParams.category || '';
  const initView = queryParams.view || ''; // 'wishlist' view
  
  // Local state for interactive shop filters
  let filters = {
    search: '',
    category: initCategory,
    minPrice: 0,
    maxPrice: 1000,
    size: '',
    color: '',
    sortBy: 'newest',
    wishlistView: initView === 'wishlist'
  };

  function renderPageStructure() {
    container.innerHTML = `
      <section class="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Header / Mode Toggles -->
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/12 pb-8 mb-10">
          <div>
            <div class="flex items-center gap-3">
              <h1 class="font-display font-black text-3xl sm:text-4xl text-white tracking-tight uppercase" id="shop-title">
                ${filters.wishlistView ? 'YOUR WISHLIST' : 'CATALOG OF ESSENTIALS'}<span class="text-[#0E45EB]">.</span>
              </h1>
              <span class="px-2.5 py-1 rounded-md bg-white/5 text-[#0E45EB] border border-white/12 font-mono text-[10px] font-bold" id="results-count">
                0 items
              </span>
            </div>
            <p class="text-white/50 text-xs sm:text-sm mt-1.5 font-sans" id="shop-subtitle">
              ${filters.wishlistView ? 'Your saved architectural silhouettes.' : 'Engineered threads curated for meticulous daily uniform rotations.'}
            </p>
          </div>

          <!-- Catalog Mode toggler -->
          <div class="flex gap-1 bg-white/5 border border-white/12 p-1 rounded-lg font-display text-[10px] font-bold uppercase tracking-wider">
            <button id="mode-catalog-btn" class="px-4 py-2 rounded-md transition-all cursor-pointer ${!filters.wishlistView ? 'bg-[#0E45EB] text-white' : 'text-gray-400 hover:text-white'}">
              BROWSE ALL
            </button>
            <button id="mode-wishlist-btn" class="px-4 py-2 rounded-md transition-all cursor-pointer ${filters.wishlistView ? 'bg-red-600 text-white' : 'text-gray-400 hover:text-white'} flex items-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              WISHLIST
            </button>
          </div>
        </div>

        <!-- Filter Grid Layout -->
        <div class="grid grid-cols-1 lg:grid-cols-4 gap-10">
          
          <!-- Filter Sidebar Column -->
          <aside class="space-y-6 lg:sticky lg:top-24 h-fit">
            
            <!-- Live Search -->
            <div class="glass-card p-6 space-y-3">
              <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">Live Search</h3>
              <div class="relative">
                <input type="text" id="filter-search" placeholder="Search parameters..." class="w-full pl-9 pr-4 py-2.5 rounded-lg bg-white/5 border border-white/12 text-xs text-white focus:outline-none focus:border-[#0E45EB] focus:ring-1 focus:ring-[#0E45EB] font-mono" />
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="absolute left-3.5 top-3.5 text-white/40"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
              </div>
            </div>

            <!-- Category checklist -->
            <div class="glass-card p-6 space-y-4">
              <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">Style Category</h3>
              <div class="flex flex-col gap-2.5 font-mono text-xs">
                <label class="flex items-center gap-2.5 cursor-pointer text-white/50 hover:text-white transition-colors">
                  <input type="radio" name="filter-category" value="" ${filters.category === '' ? 'checked' : ''} class="accent-[#0E45EB]" /> ALL STYLES
                </label>
                <label class="flex items-center gap-2.5 cursor-pointer text-white/50 hover:text-white transition-colors">
                  <input type="radio" name="filter-category" value="Minimalist" ${filters.category === 'Minimalist' ? 'checked' : ''} class="accent-[#0E45EB]" /> MINIMALIST ESSENTIALS
                </label>
                <label class="flex items-center gap-2.5 cursor-pointer text-white/50 hover:text-white transition-colors">
                  <input type="radio" name="filter-category" value="Streetwear" ${filters.category === 'Streetwear' ? 'checked' : ''} class="accent-[#0E45EB]" /> BRUTALIST STREETWEAR
                </label>
                <label class="flex items-center gap-2.5 cursor-pointer text-white/50 hover:text-white transition-colors">
                  <input type="radio" name="filter-category" value="Performance" ${filters.category === 'Performance' ? 'checked' : ''} class="accent-[#0E45EB]" /> KINETIC PERFORMANCE
                </label>
                <label class="flex items-center gap-2.5 cursor-pointer text-white/50 hover:text-white transition-colors">
                  <input type="radio" name="filter-category" value="Retro" ${filters.category === 'Retro' ? 'checked' : ''} class="accent-[#0E45EB]" /> HERITAGE VINTAGE
                </label>
              </div>
            </div>

            <!-- Price Slider -->
            <div class="glass-card p-6 space-y-4">
              <div class="flex justify-between items-center border-b border-white/5 pb-2">
                <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase">Max Budget</h3>
                <span id="price-slider-value" class="text-[10px] font-mono font-bold text-[#0E45EB] bg-white/5 border border-white/12 px-2 py-0.5 rounded">৳${filters.maxPrice}</span>
              </div>
              <input type="range" id="filter-price-slider" min="100" max="1000" value="${filters.maxPrice}" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#0E45EB]" />
              <div class="flex justify-between text-[10px] font-mono text-white/40">
                <span>৳100</span>
                <span>৳1000</span>
              </div>
            </div>

            <!-- Sizes filter pills -->
            <div class="glass-card p-6 space-y-4">
              <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">Tailor Size</h3>
              <div class="flex flex-wrap gap-2">
                ${['All', 'S', 'M', 'L', 'XL', 'XXL'].map(sz => `
                  <button class="size-filter-btn px-3 py-1.5 rounded-lg border text-xs font-semibold font-mono tracking-wider transition-all cursor-pointer ${((sz === 'All' && filters.size === '') || filters.size === sz) ? 'border-[#0E45EB] bg-[#0E45EB]/10 text-[#0E45EB]' : 'border-white/12 bg-white/[0.01] text-gray-400 hover:border-white/30 hover:text-white'}" data-size="${sz === 'All' ? '' : sz}">
                    ${sz}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Colors selection bubbles -->
            <div class="glass-card p-6 space-y-4">
              <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/5 pb-2">Color Palette</h3>
              <div class="flex flex-wrap gap-2.5">
                <!-- All colors trigger -->
                <button class="color-filter-btn w-7 h-7 rounded-full border flex items-center justify-center text-[9px] font-bold cursor-pointer ${filters.color === '' ? 'border-white bg-white/20 text-white' : 'border-white/10 bg-white/5 text-gray-400'}" data-color="" title="All Colors">
                  ALL
                </button>
                <!-- Extract unique hexes -->
                ${getUniqueColors(products).map(col => `
                  <button class="color-filter-btn w-7 h-7 rounded-full border-2 transition-all relative cursor-pointer ${filters.color === col.name ? 'border-[#0E45EB] scale-110 shadow-[0_0_10px_rgba(14,69,235,0.4)]' : 'border-transparent hover:scale-105'}" style="background-color: ${col.hex}" data-color="${col.name}" title="${col.name}">
                    ${filters.color === col.name ? `<span class="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full bg-white shadow-md"></span>` : ''}
                  </button>
                `).join('')}
              </div>
            </div>

            <!-- Reset Filters CTA -->
            <button id="reset-filters-btn" class="w-full py-3 rounded-lg border border-white/12 hover:border-red-500/40 hover:bg-red-950/10 hover:text-red-400 font-display text-[10px] font-bold tracking-wider transition-all uppercase cursor-pointer">
              Reset Filters
            </button>

          </aside>

          <!-- Catalog Cards Column Grid -->
          <div class="lg:col-span-3 space-y-6">
            
            <!-- Sort and results header -->
            <div class="flex items-center justify-between bg-white/[0.01] border border-white/12 p-4 rounded-xl font-sans text-sm">
              <span class="text-white/60 text-xs font-mono" id="filtering-status-label">Showing results</span>
              <div class="flex items-center gap-2">
                <span class="text-white/40 text-[10px] uppercase tracking-widest font-mono font-bold">Sort By:</span>
                <select id="sort-select" class="bg-[#050505] border border-white/12 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#0E45EB] font-mono cursor-pointer">
                  <option value="newest" ${filters.sortBy === 'newest' ? 'selected' : ''}>Newest Releases</option>
                  <option value="price-asc" ${filters.sortBy === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                  <option value="price-desc" ${filters.sortBy === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
                  <option value="rating" ${filters.sortBy === 'rating' ? 'selected' : ''}>Star Rating</option>
                </select>
              </div>
            </div>

            <!-- Catalog items inject container -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="shop-cards-grid">
              <!-- Cards rendered dynamically -->
            </div>

          </div>

        </div>
      </section>
    `;
  }

  // Get unique colors catalog helper
  function getUniqueColors(pArray) {
    const list = [];
    pArray.forEach(p => {
      p.colors.forEach(c => {
        if (!list.some(el => el.name === c.name)) {
          list.push(c);
        }
      });
    });
    return list;
  }

  // Execution:
  renderPageStructure();
  const cardsGrid = container.querySelector('#shop-cards-grid');

  function renderFilteredGrid() {
    let list = filters.wishlistView ? getWishlist() : [...products];

    // Apply Live Search
    if (filters.search.trim()) {
      const q = filters.search.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.brand.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        Object.values(p.specifications).some(val => val.toLowerCase().includes(q))
      );
    }

    // Apply Style Category
    if (filters.category) {
      list = list.filter(p => p.category === filters.category);
    }

    // Apply Price Threshold (using discount pricing)
    list = list.filter(p => {
      const finalPrice = p.price * (1 - p.discount / 100);
      return finalPrice <= filters.maxPrice;
    });

    // Apply Size pucker
    if (filters.size) {
      list = list.filter(p => p.sizes.includes(filters.size));
    }

    // Apply Color block pucker
    if (filters.color) {
      list = list.filter(p => p.colors.some(c => c.name === filters.color));
    }

    // Sorting Engine
    if (filters.sortBy === 'price-asc') {
      list.sort((a, b) => {
        const pA = a.price * (1 - a.discount / 100);
        const pB = b.price * (1 - b.discount / 100);
        return pA - pB;
      });
    } else if (filters.sortBy === 'price-desc') {
      list.sort((a, b) => {
        const pA = a.price * (1 - a.discount / 100);
        const pB = b.price * (1 - b.discount / 100);
        return pB - pA;
      });
    } else if (filters.sortBy === 'rating') {
      // simulate ratings or premium weight
      list.sort((a, b) => b.stock - a.stock);
    } else if (filters.sortBy === 'newest') {
      list.sort((a, b) => b.id - a.id);
    }

    // Update Counts Labels
    const countBadge = container.querySelector('#results-count');
    if (countBadge) countBadge.textContent = `${list.length} item${list.length !== 1 ? 's' : ''}`;

    // Render cards
    if (list.length === 0) {
      cardsGrid.innerHTML = `
        <div class="col-span-full py-20 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
          <span class="p-4 rounded-full bg-white/5 border border-white/10 text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-search-code"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/><path d="m9 8.5-2 2.5 2 2.5"/><path d="m13 13.5 2-2.5-2-2.5"/></svg>
          </span>
          <div class="space-y-1">
            <h4 class="font-display font-semibold text-lg text-white">No items found</h4>
            <p class="text-sm text-gray-500 max-w-xs font-sans">We couldn't locate any matching blueprints. Try broadening your criteria or resetting filters.</p>
          </div>
        </div>
      `;
      return;
    }

    cardsGrid.innerHTML = list.map(p => {
      // Find color that matches the filter, otherwise select default first color
      let activeColor = p.colors[0];
      if (filters.color) {
        const matched = p.colors.find(c => c.name === filters.color);
        if (matched) activeColor = matched;
      }

      const hasDiscount = p.discount > 0;
      const finalPrice = p.price * (1 - p.discount / 100);
      const isFav = isInWishlist(p.id);

      return `
        <div class="glass-card overflow-hidden group flex flex-col justify-between animate-fade-in" data-product-id="${p.id}" data-active-color="${activeColor.hex}">
          <div class="p-5">
            
            <!-- Utility tags -->
            <div class="flex items-center justify-between mb-4 relative z-10">
              <div class="flex gap-1.5">
                ${p.stock < 20 ? `<span class="px-2 py-0.5 rounded bg-amber-950 border border-amber-800 text-amber-400 text-[8px] font-mono font-bold uppercase tracking-wider">Low Stock (${p.stock})</span>` : ''}
                ${hasDiscount ? `<span class="px-2 py-0.5 rounded bg-red-950 border border-red-800 text-red-400 text-[8px] font-mono font-bold uppercase tracking-wider">Sale</span>` : ''}
              </div>
              <button class="shop-wishlist-toggle p-2 rounded-full hover:bg-white/5 transition-colors ${isFav ? 'text-red-500' : 'text-gray-400'}" data-id="${p.id}">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heart"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              </button>
            </div>

            <!-- Canvas/Stage -->
            <div class="block aspect-square w-full rounded-xl bg-white/[0.01] border border-white/5 p-4 flex items-center justify-center relative overflow-hidden group/canvas">
              <div class="absolute inset-0 bg-gradient-to-tr from-[#0E45EB]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
              
              <!-- Floating Copy & Paste controls overlay -->
              <div class="absolute top-3 right-3 z-20 flex gap-1.5 opacity-0 group-hover/canvas:opacity-100 transition-opacity duration-300">
                <button class="shop-copy-design-btn p-2 rounded-lg bg-black/80 hover:bg-[#0E45EB] text-white border border-white/10 transition-colors flex items-center gap-1 text-[10px] font-mono tracking-tight cursor-pointer" data-id="${p.id}" title="Copy T-Shirt SVG Design">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-copy"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                  COPY
                </button>
                <button class="shop-paste-design-btn p-2 rounded-lg bg-black/80 hover:bg-[#0E45EB] text-white border border-white/10 transition-colors flex items-center gap-1 text-[10px] font-mono tracking-tight cursor-pointer" data-id="${p.id}" title="Paste Custom Image from Clipboard">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clipboard-paste"><path d="M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3a1 1 0 0 0-1-1Z"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
                  PASTE
                </button>
              </div>

              <a href="#/product/${p.slug}" class="zoom-container w-4/5 h-4/5 flex items-center justify-center">
                ${renderTShirtSVG(activeColor.hex, p.images[0], { width: '100%', height: '100%', allOverPrint: p.allOverPrint, ...(p.options || {}) })}
              </a>
              <button class="shop-quick-view-btn absolute bottom-4 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 translate-y-2 hover:translate-y-0 transition-all px-4 py-2 rounded-lg bg-black/80 hover:bg-[#0E45EB] text-xs font-semibold tracking-wider font-display text-white border border-white/10" data-id="${p.id}">
                QUICK VIEW
              </button>
            </div>

            <!-- Typography details -->
            <div class="mt-5 space-y-1">
              <p class="text-[9px] text-gray-500 uppercase tracking-widest font-mono font-medium">${p.brand} • ${p.category}</p>
              <h3 class="font-display font-semibold text-base text-white group-hover:text-[#0E45EB] transition-colors">
                <a href="#/product/${p.slug}">${p.name}</a>
              </h3>
              
              <div class="flex items-center gap-1 text-xs text-amber-500">
                <span>★★★★★</span>
                <span class="text-gray-500 text-[9px] mt-0.5">(4.9)</span>
              </div>

              <!-- Price tag -->
              <div class="flex items-center gap-2.5 pt-1">
                <span class="font-display font-bold text-base text-white">৳${finalPrice.toFixed(2)}</span>
                ${hasDiscount ? `
                  <span class="font-sans text-xs text-gray-500 line-through">৳${p.price.toFixed(2)}</span>
                ` : ''}
              </div>

              <!-- Interactive Color dot row -->
              <div class="flex gap-1.5 pt-2">
                ${p.colors.map(col => `
                  <button class="card-color-dot-btn w-3.5 h-3.5 rounded-full border border-white/10 block hover:scale-110 transition-transform ${col.name === activeColor.name ? 'ring-1 ring-[#0E45EB] ring-offset-1 ring-offset-black' : ''}" style="background-color: ${col.hex}" data-id="${p.id}" data-color-name="${col.name}" title="${col.name}"></button>
                `).join('')}
              </div>

            </div>
          </div>

          <!-- Actions footer -->
          <div class="p-5 pt-0 grid grid-cols-2 gap-2 mt-auto border-t border-white/5">
            <button class="shop-add-to-cart-quick py-2 rounded-lg border border-[#0E45EB]/20 hover:border-[#0E45EB] bg-[#0E45EB]/5 hover:bg-[#0E45EB] text-[10px] font-semibold tracking-wider text-white transition-all font-display uppercase" data-id="${p.id}" data-color="${activeColor.name}" data-size="${p.sizes[0]}">
              ADD TO CART
            </button>
            <a href="#/product/${p.slug}" class="py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[10px] font-semibold tracking-wider text-white hover:text-[#0E45EB] transition-all font-display text-center flex items-center justify-center uppercase border border-white/5">
              BUY NOW
            </a>
          </div>
        </div>
      `;
    }).join('');

    hookInteractiveListeners();
  }

  function hookInteractiveListeners() {
    // Search input keyup
    const searchInput = container.querySelector('#filter-search');
    if (searchInput) {
      searchInput.value = filters.search;
      // Use input event for live responsive search
      searchInput.oninput = (e) => {
        filters.search = e.target.value;
        renderFilteredGrid();
      };
    }

    // Category Radios
    container.querySelectorAll('input[name="filter-category"]').forEach(radio => {
      radio.onchange = (e) => {
        filters.category = e.target.value;
        renderFilteredGrid();
      };
    });

    // Price Slider
    const slider = container.querySelector('#filter-price-slider');
    const sliderValue = container.querySelector('#price-slider-value');
    if (slider) {
      slider.oninput = (e) => {
        filters.maxPrice = parseInt(e.target.value);
        if (sliderValue) sliderValue.textContent = `৳${filters.maxPrice}`;
        renderFilteredGrid();
      };
    }

    // Size button toggles
    container.querySelectorAll('.size-filter-btn').forEach(btn => {
      btn.onclick = () => {
        filters.size = btn.getAttribute('data-size');
        // Re-render structural button styles
        container.querySelectorAll('.size-filter-btn').forEach(b => {
          b.className = `size-filter-btn px-3 py-1.5 rounded-lg border text-xs font-semibold font-mono tracking-wider transition-all ${(b.getAttribute('data-size') === filters.size) ? 'border-[#0E45EB] bg-[#0E45EB]/10 text-[#0E45EB]' : 'border-white/5 bg-white/[0.01] text-gray-400 hover:border-white/20 hover:text-white'}`;
        });
        renderFilteredGrid();
      };
    });

    // Color bubbles toggles
    container.querySelectorAll('.color-filter-btn').forEach(btn => {
      btn.onclick = () => {
        filters.color = btn.getAttribute('data-color');
        // Re-render outlines
        container.querySelectorAll('.color-filter-btn').forEach(b => {
          if (b.getAttribute('data-color') === '') {
            b.className = `color-filter-btn w-7 h-7 rounded-full border flex items-center justify-center text-[10px] font-bold ${filters.color === '' ? 'border-white bg-white/25 text-white' : 'border-white/10 bg-white/5 text-gray-400'}`;
          } else {
            const hasChecked = b.getAttribute('data-color') === filters.color;
            b.className = `color-filter-btn w-7 h-7 rounded-full border-2 transition-all relative ${hasChecked ? 'border-[#0E45EB] scale-110 shadow-[0_0_10px_rgba(14,69,235,0.4)]' : 'border-transparent hover:scale-105'}`;
            // Toggle indicator dot
            const span = b.querySelector('span');
            if (span && !hasChecked) span.remove();
            if (!span && hasChecked) b.innerHTML = `<span class="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full bg-white shadow-md"></span>`;
          }
        });
        renderFilteredGrid();
      };
    });

    // Sort Select
    const sortSelect = container.querySelector('#sort-select');
    if (sortSelect) {
      sortSelect.onchange = (e) => {
        filters.sortBy = e.target.value;
        renderFilteredGrid();
      };
    }

    // Reset CTA
    const resetBtn = container.querySelector('#reset-filters-btn');
    if (resetBtn) {
      resetBtn.onclick = () => {
        filters = {
          search: '',
          category: '',
          minPrice: 0,
          maxPrice: 100,
          size: '',
          color: '',
          sortBy: 'newest',
          wishlistView: false
        };
        renderPageStructure();
        renderFilteredGrid();
      };
    }

    // Wishlist view switches
    const catalogBtn = container.querySelector('#mode-catalog-btn');
    const wishlistBtn = container.querySelector('#mode-wishlist-btn');
    const titleLabel = container.querySelector('#shop-title');
    const subtitleLabel = container.querySelector('#shop-subtitle');

    if (catalogBtn && wishlistBtn) {
      catalogBtn.onclick = () => {
        filters.wishlistView = false;
        catalogBtn.className = 'px-4 py-2 rounded-lg transition-all bg-[#0E45EB] text-white';
        wishlistBtn.className = 'px-4 py-2 rounded-lg transition-all text-gray-400 hover:text-white flex items-center gap-1.5';
        if (titleLabel) titleLabel.textContent = 'CATALOG OF ESSENTIALS';
        if (subtitleLabel) subtitleLabel.textContent = 'Engineered threads curated for meticulous daily uniform rotations.';
        renderFilteredGrid();
      };

      wishlistBtn.onclick = () => {
        filters.wishlistView = true;
        catalogBtn.className = 'px-4 py-2 rounded-lg transition-all text-gray-400 hover:text-white';
        wishlistBtn.className = 'px-4 py-2 rounded-lg transition-all bg-red-600 text-white flex items-center gap-1.5';
        if (titleLabel) titleLabel.textContent = 'YOUR WISHLIST';
        if (subtitleLabel) subtitleLabel.textContent = 'Your saved architectural silhouettes.';
        renderFilteredGrid();
      };
    }

    // Card Inner interactive color dot switches
    container.querySelectorAll('.card-color-dot-btn').forEach(dot => {
      dot.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pId = parseInt(dot.getAttribute('data-id'));
        const colName = dot.getAttribute('data-color-name');
        
        // Update specific product's rendered SVG on the card
        const card = container.querySelector(`.glass-card[data-product-id="${pId}"]`);
        const product = products.find(p => p.id === pId);
        if (card && product) {
          const matchedColor = product.colors.find(c => c.name === colName);
          if (matchedColor) {
            // Re-render SVG container with new color
            const zoomContainer = card.querySelector('.zoom-container');
            if (zoomContainer) {
              zoomContainer.innerHTML = renderTShirtSVG(matchedColor.hex, product.images[0], { width: '100%', height: '100%' });
            }
            
            // Highlight selected dot
            card.querySelectorAll('.card-color-dot-btn').forEach(d => {
              d.className = `card-color-dot-btn w-3.5 h-3.5 rounded-full border border-white/10 block hover:scale-110 transition-transform ${d.getAttribute('data-color-name') === colName ? 'ring-1 ring-[#0E45EB] ring-offset-1 ring-offset-black' : ''}`;
            });

            // Update Add to Cart button color parameters
            const addBtn = card.querySelector('.shop-add-to-cart-quick');
            if (addBtn) addBtn.setAttribute('data-color', colName);
          }
        }
      };
    });

    // Wishlist click toggler
    container.querySelectorAll('.shop-wishlist-toggle').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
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
            // If in wishlist view, re-render immediately to hide the card
            if (filters.wishlistView) {
              renderFilteredGrid();
            }
          }
        }
      };
    });

    // Add to cart quick button clicks
    container.querySelectorAll('.shop-add-to-cart-quick').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        const pId = parseInt(btn.getAttribute('data-id'));
        const color = btn.getAttribute('data-color');
        const size = btn.getAttribute('data-size');
        const product = products.find(p => p.id === pId);
        if (product) {
          addToCart(product, color, size, 1);
          showToast(`Added to cart: ${product.name} (${size}/${color})`);
        }
      };
    });

    // Quick View Buttons
    container.querySelectorAll('.shop-quick-view-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pId = parseInt(btn.getAttribute('data-id'));
        window.dispatchEvent(new CustomEvent('open-quickview', { detail: pId }));
      };
    });

    // Copy Design buttons
    container.querySelectorAll('.shop-copy-design-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pId = parseInt(btn.getAttribute('data-id'));
        const product = products.find(p => p.id === pId);
        const card = container.querySelector(`.glass-card[data-product-id="${pId}"]`);
        if (product && card) {
          const activeColorHex = card.getAttribute('data-active-color') || product.colors[0].hex;
          const svgMarkup = renderTShirtSVG(activeColorHex, product.images[0], { width: '100%', height: '100%', interactive: false, allOverPrint: product.allOverPrint });
          navigator.clipboard.writeText(svgMarkup).then(() => {
            showToast(`Copied ${product.name} Design (SVG) to clipboard!`);
          }).catch(err => {
            showToast(`Unable to copy automatically. Please try again or paste directly.`);
          });
        }
      };
    });

    // Paste Design buttons
    container.querySelectorAll('.shop-paste-design-btn').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pId = parseInt(btn.getAttribute('data-id'));
        const product = products.find(p => p.id === pId);
        if (product) {
          if (navigator.clipboard && navigator.clipboard.read) {
            navigator.clipboard.read().then(async (items) => {
              for (const item of items) {
                for (const type of item.types) {
                  if (type.startsWith('image/')) {
                    const blob = await item.getType(type);
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      product.images[0] = event.target.result;
                      renderFilteredGrid();
                      showToast(`Custom graphic pasted onto ${product.name}!`);
                    };
                    reader.readAsDataURL(blob);
                    return;
                  }
                }
              }
              const text = await navigator.clipboard.readText();
              if (text && (text.startsWith('http') || text.startsWith('data:') || text.includes('/'))) {
                product.images[0] = text.trim();
                renderFilteredGrid();
                showToast(`Pasted custom graphic URL onto ${product.name}!`);
              } else {
                showPasteModal(product, () => renderFilteredGrid(), showToast);
              }
            }).catch(() => {
              showPasteModal(product, () => renderFilteredGrid(), showToast);
            });
          } else {
            showPasteModal(product, () => renderFilteredGrid(), showToast);
          }
        }
      };
    });
  }

  // Initial render
  renderFilteredGrid();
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
