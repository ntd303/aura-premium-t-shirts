/**
 * AURA Core Dynamic Application Engine
 * Coordinates client-side fetch calls, hash routing, state badge synchronizations,
 * quick-view modal injections, and responsive drawers.
 */

import { getCart, syncNavBadges } from './cart-state.js';
import { renderTShirtSVG } from './tshirt-renderer.js';
import { renderHome } from './pages/home.js';
import { renderShop } from './pages/shop.js';
import { renderProductDetails } from './pages/details.js';
import { renderCartPage, renderCheckoutPage } from './pages/cart-checkout.js';
import { renderAboutPage, renderContactPage, render404Page } from './pages/static-pages.js';
import { renderAdminPage } from './pages/admin.js';

// Global memory state
let appProducts = [];

// Dynamic Alert Toast Controller
export function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-item';
  toast.innerHTML = `
    <span class="w-2.5 h-2.5 rounded-full bg-[#0E45EB] shadow-[0_0_8px_rgba(14,69,235,0.8)]"></span>
    <span class="font-sans text-xs font-semibold">${message}</span>
  `;

  container.appendChild(toast);

  // Auto-remove after 4 seconds with smooth slide-out transition
  setTimeout(() => {
    toast.classList.add('closing');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 4000);
}

let activeRouteCleanup = null;

// Master Client-side Router
async function routeApp() {
  const appView = document.getElementById('app-view');
  if (!appView) return;

  // Run previous route cleanup if any
  if (activeRouteCleanup) {
    try {
      activeRouteCleanup();
    } catch (e) {
      console.warn("Error running previous route cleanup:", e);
    }
    activeRouteCleanup = null;
  }

  // Fade view out for transition effect
  appView.style.opacity = '0';

  // Extract hash path and parameters
  const hash = window.location.hash || '#/';
  const [path, queryString] = hash.split('?');
  
  // Parse query parameters helper
  const queryParams = {};
  if (queryString) {
    const pairs = queryString.split('&');
    pairs.forEach(pair => {
      const [key, val] = pair.split('=');
      queryParams[decodeURIComponent(key)] = decodeURIComponent(val || '');
    });
  }

  // Sync nav bar styling links
  updateActiveNavLink(path);

  // Close mobile drawer on route trigger
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenu) mobileMenu.classList.add('hidden');

  // Always fetch latest products from server to keep store catalog fully sync'd (e.g. newly added/updated products)
  try {
    let fetched = false;
    try {
      const { supabase } = await import('./supabase.js');
      const { data, error } = await supabase.from('products').select('*').order('id', { ascending: true });
      if (!error && data && data.length > 0) {
        appProducts = data.map(row => ({
          id: row.id,
          slug: row.slug,
          name: row.name,
          category: row.category,
          brand: row.brand,
          price: parseFloat(row.price),
          discount: parseFloat(row.discount || 0),
          stock: parseInt(row.stock || 0),
          colors: typeof row.colors === 'string' ? JSON.parse(row.colors) : row.colors,
          sizes: typeof row.sizes === 'string' ? JSON.parse(row.sizes) : row.sizes,
          description: row.description,
          specifications: typeof row.specifications === 'string' ? JSON.parse(row.specifications) : row.specifications,
          images: typeof row.images === 'string' ? JSON.parse(row.images) : row.images,
          featured: !!row.featured,
          bestseller: !!row.bestseller
        }));
        fetched = true;
      }
    } catch (sbErr) {
      console.error("Failed to fetch products from Supabase directly:", sbErr);
    }

    if (!fetched) {
      const response = await fetch('/api/products');
      if (response.ok) {
        appProducts = await response.json();
        fetched = true;
      }
    }

    if (!fetched && appProducts.length === 0) {
      console.error("Failed to load backend products database. Using local fallback.");
      appProducts = getFallbackProducts();
    }
  } catch (err) {
    console.error("Error communicating with product catalog server:", err);
    if (appProducts.length === 0) {
      appProducts = getFallbackProducts();
    }
  }

  // Route matches
  setTimeout(() => {
    if (path === '#/' || path === '') {
      renderHome(appView, appProducts, showToast);
    } else if (path === '#/shop') {
      renderShop(appView, appProducts, queryParams, showToast);
    } else if (path.startsWith('#/product/')) {
      const slug = path.replace('#/product/', '');
      renderProductDetails(appView, appProducts, slug, showToast);
    } else if (path === '#/cart') {
      renderCartPage(appView, showToast);
    } else if (path === '#/checkout') {
      renderCheckoutPage(appView, showToast);
    } else if (path === '#/admin') {
      activeRouteCleanup = renderAdminPage(appView, showToast);
    } else if (path === '#/about') {
      renderAboutPage(appView, showToast);
    } else if (path === '#/contact') {
      renderContactPage(appView, showToast);
    } else {
      render404Page(appView);
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Fade view back in
    appView.style.opacity = '1';
  }, 150);
}

// Nav items active highlight coordinator
function updateActiveNavLink(hashPath) {
  const links = document.querySelectorAll('.nav-link');
  links.forEach(l => {
    const href = l.getAttribute('href');
    if (href === hashPath) {
      l.classList.remove('text-gray-300');
      l.classList.add('text-white', 'border-b-2', 'border-[#0E45EB]');
    } else {
      l.classList.add('text-gray-300');
      l.classList.remove('text-white', 'border-b-2', 'border-[#0E45EB]');
    }
  });
}

// Quick View Modal Controller
function hookQuickViewModal() {
  const backdrop = document.getElementById('quickview-backdrop');
  const modalContent = document.getElementById('quickview-modal-content');

  if (!backdrop || !modalContent) return;

  // Listen to custom quick view events
  window.addEventListener('open-quickview', (e) => {
    const pId = e.detail;
    const product = appProducts.find(p => p.id === pId);
    if (!product) return;

    let selectedColor = product.colors[0];
    let selectedSize = product.sizes[0];

    const finalPrice = product.price * (1 - product.discount / 100);

    // Render Quick View layout
    modalContent.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-12 h-full gap-6 p-8 relative">
        <!-- Close Button -->
        <button id="qv-close-btn" class="absolute top-4 right-4 p-2 rounded-full hover:bg-white/5 text-gray-500 hover:text-white transition-colors z-20">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
        </button>

        <!-- Product SVG Vector showcase -->
        <div class="md:col-span-5 rounded-xl bg-white/[0.01] border border-white/5 p-6 flex items-center justify-center relative">
          <div class="absolute inset-0 bg-gradient-to-tr from-[#0E45EB]/5 to-transparent"></div>
          <div class="w-11/12 h-11/12 flex items-center justify-center relative z-10" id="qv-svg-container">
            ${renderTShirtSVG(selectedColor.hex, product.images[0], { width: '100%', height: '100%', allOverPrint: product.allOverPrint, ...(product.options || {}) })}
          </div>
        </div>

        <!-- Specifications / Actions -->
        <div class="md:col-span-7 flex flex-col justify-between space-y-6">
          <div class="space-y-4">
            <div>
              <span class="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] font-mono text-gray-400 uppercase tracking-widest">${product.brand}</span>
              <h2 class="font-display font-bold text-2xl text-white mt-1">${product.name}</h2>
              <p class="text-xs text-amber-500 mt-1 font-sans">★★★★★ <span class="text-gray-500 text-[10px]">(4.9 out of 5)</span></p>
            </div>

            <p class="text-gray-400 text-xs sm:text-sm font-sans leading-relaxed">${product.description}</p>

            <div class="flex items-baseline gap-3 py-3 border-y border-white/5">
              <span class="font-display font-bold text-2xl text-white">৳${finalPrice.toFixed(2)}</span>
              ${product.discount > 0 ? `
                <span class="font-sans text-sm text-gray-500 line-through">৳${product.price.toFixed(2)}</span>
                <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 border border-red-800 text-red-400">-${product.discount}%</span>
              ` : ''}
            </div>

            <!-- Interative Attributes -->
            <div class="grid grid-cols-2 gap-4">
              <!-- Colors -->
              <div class="space-y-2">
                <p class="text-[10px] font-mono text-gray-400 uppercase tracking-wider">COLOR: <span class="text-white" id="qv-color-label">${selectedColor.name}</span></p>
                <div class="flex gap-2">
                  ${product.colors.map(col => `
                    <button class="qv-color-btn w-7 h-7 rounded-full border-2 transition-all relative ${col.name === selectedColor.name ? 'border-[#0E45EB] scale-105' : 'border-transparent'}" style="background-color: ${col.hex}" data-color-name="${col.name}">
                      ${col.name === selectedColor.name ? `<span class="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full bg-white shadow-md"></span>` : ''}
                    </button>
                  `).join('')}
                </div>
              </div>

              <!-- Sizes -->
              <div class="space-y-2">
                <p class="text-[10px] font-mono text-gray-400 uppercase tracking-wider">SIZE: <span class="text-white" id="qv-size-label">${selectedSize}</span></p>
                <div class="flex gap-1.5">
                  ${product.sizes.map(sz => `
                    <button class="qv-size-btn px-2.5 py-1.5 rounded-lg border text-[10px] font-mono font-bold tracking-wider transition-all ${sz === selectedSize ? 'border-[#0E45EB] bg-[#0E45EB]/10 text-[#0E45EB]' : 'border-white/5 bg-white/[0.01] text-gray-400'}" data-size="${sz}">
                      ${sz}
                    </button>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>

          <!-- Quick view actions -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/5">
            <button id="qv-add-cart-btn" class="h-11 rounded-xl bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-semibold tracking-wider text-white uppercase transition-colors flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(14,69,235,0.2)]">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
              ADD TO CART
            </button>
            <a href="#/product/${product.slug}" id="qv-details-link" class="h-11 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold tracking-wider text-white hover:text-[#0E45EB] transition-all font-display flex items-center justify-center uppercase border border-white/5">
              FULL SPECIFICATIONS
            </a>
          </div>

        </div>
      </div>
    `;

    // Display modal backdrop
    backdrop.classList.remove('hidden');
    backdrop.classList.add('flex');
    document.body.style.overflow = 'hidden'; // Lock background scroll

    // Modal Events: Close Actions
    const closeModal = () => {
      backdrop.classList.add('hidden');
      backdrop.classList.remove('flex');
      document.body.style.overflow = ''; // Unlock background scroll
    };

    const closeBtn = modalContent.querySelector('#qv-close-btn');
    if (closeBtn) closeBtn.onclick = closeModal;
    
    // Close on backdrop outside clicks
    backdrop.onclick = (e) => {
      if (e.target === backdrop) closeModal();
    };

    // Close on Details page link clicks
    const detailsLink = modalContent.querySelector('#qv-details-link');
    if (detailsLink) detailsLink.onclick = closeModal;

    // Attributes: Color switches
    modalContent.querySelectorAll('.qv-color-btn').forEach(btn => {
      btn.onclick = () => {
        const colName = btn.getAttribute('data-color-name');
        selectedColor = product.colors.find(c => c.name === colName);
        
        // Update labels
        const colLabel = modalContent.querySelector('#qv-color-label');
        if (colLabel) colLabel.textContent = selectedColor.name;

        // Re-render model
        const svgContainer = modalContent.querySelector('#qv-svg-container');
        if (svgContainer) {
          svgContainer.innerHTML = renderTShirtSVG(selectedColor.hex, product.images[0], { width: '100%', height: '100%' });
        }

        // Re-highlight colors
        modalContent.querySelectorAll('.qv-color-btn').forEach(b => {
          const isSelected = b.getAttribute('data-color-name') === selectedColor.name;
          b.className = `qv-color-btn w-7 h-7 rounded-full border-2 transition-all relative ${isSelected ? 'border-[#0E45EB] scale-105' : 'border-transparent'}`;
          b.innerHTML = isSelected ? `<span class="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full bg-white shadow-md"></span>` : '';
        });
      };
    });

    // Attributes: Size switches
    modalContent.querySelectorAll('.qv-size-btn').forEach(btn => {
      btn.onclick = () => {
        selectedSize = btn.getAttribute('data-size');
        const szLabel = modalContent.querySelector('#qv-size-label');
        if (szLabel) szLabel.textContent = selectedSize;

        modalContent.querySelectorAll('.qv-size-btn').forEach(b => {
          b.className = `qv-size-btn px-2.5 py-1.5 rounded-lg border text-[10px] font-mono font-bold tracking-wider transition-all ${b.getAttribute('data-size') === selectedSize ? 'border-[#0E45EB] bg-[#0E45EB]/10 text-[#0E45EB]' : 'border-white/5 bg-white/[0.01] text-gray-400'}`;
        });
      };
    });

    // Add to cart click inside quick-view
    const qvAddBtn = modalContent.querySelector('#qv-add-cart-btn');
    if (qvAddBtn) {
      qvAddBtn.onclick = () => {
        import('./cart-state.js').then(module => {
          module.addToCart(product, selectedColor.name, selectedSize, 1);
          showToast(`Successfully added cart: ${product.name} (Size: ${selectedSize}, Color: ${selectedColor.name})`);
          closeModal();
        });
      };
    }

  });
}

// Mobile navigation menu toggling
function hookMobileDrawer() {
  const toggleBtn = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-menu');

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      drawer.classList.toggle('hidden');
    });
  }
}

// Dynamic settings loader and applier
export async function loadAndApplySettings() {
  try {
    let settings = null;
    try {
      const { supabase } = await import('./supabase.js');
      const { data, error } = await supabase.from('store_settings').select('*').order('id', { ascending: true }).limit(1);
      if (!error && data && data.length > 0) {
        const row = data[0];
        settings = {
          storeName: row.store_name,
          storeLogoText: row.store_logo_text,
          storeLogoIcon: row.store_logo_icon,
          storeAccentColor: row.store_accent_color,
          storeAccentColorHover: row.store_accent_color_hover,
          storeDescription: row.store_description,
          slogan: row.slogan,
          contactPhone: row.contact_phone,
          contactEmail: row.contact_email,
          contactAddress: row.contact_address,
          telegramBotToken: row.telegram_bot_token,
          telegramChatId: row.telegram_chat_id
        };
      }
    } catch (sbErr) {
      console.error("Failed to load settings from Supabase directly:", sbErr);
    }

    if (!settings) {
      const res = await fetch('/api/settings');
      if (res.ok) {
        settings = await res.json();
      }
    }

    if (settings) {
      window.storeSettings = settings; // Expose globally for other modules

      // 1. Update Document Title
      if (settings.storeName && settings.slogan) {
        document.title = `${settings.storeName} | ${settings.slogan}`;
      } else if (settings.storeName) {
        document.title = settings.storeName;
      }

      // 2. Update Header Logo
      const headerLogo = document.getElementById('header-logo-text');
      if (headerLogo) {
        headerLogo.innerHTML = `${settings.storeLogoText || settings.storeName || 'AURA'}<span class="text-primary">.</span>`;
      }

      // 3. Update Footer Logo Icon
      const footerLogoIcon = document.getElementById('footer-logo-icon');
      if (footerLogoIcon) {
        footerLogoIcon.textContent = (settings.storeLogoIcon || settings.storeName || 'A').charAt(0).toUpperCase();
      }

      // 4. Update Footer Logo Text
      const footerLogoText = document.getElementById('footer-logo-text');
      if (footerLogoText) {
        footerLogoText.textContent = settings.storeLogoText || settings.storeName || 'AURA';
      }

      // 5. Update Footer Description
      const footerDesc = document.getElementById('footer-description');
      if (footerDesc && settings.storeDescription) {
        footerDesc.textContent = settings.storeDescription;
      }

      // 6. Update Footer Copyright
      const footerCopy = document.getElementById('footer-copyright');
      if (footerCopy && settings.storeName) {
        footerCopy.innerHTML = `&copy; 2026 ${settings.storeName} Inc. All engineered rights reserved.`;
      }

      // 7. Update Accent Color Variables
      if (settings.storeAccentColor) {
        document.documentElement.style.setProperty('--color-primary', settings.storeAccentColor);
      }
      if (settings.storeAccentColorHover) {
        document.documentElement.style.setProperty('--color-primary-hover', settings.storeAccentColorHover);
      }

      // Dispatch custom event indicating settings are loaded
      window.dispatchEvent(new CustomEvent('settings-loaded', { detail: settings }));
    }
  } catch (err) {
    console.error("Failed to load store settings:", err);
  }
}

// Initial Core Bootstrapper run
function initApp() {
  // Sync state changes on custom alerts
  window.addEventListener('cart-updated', syncNavBadges);
  window.addEventListener('wishlist-updated', syncNavBadges);

  // Hook layout events
  hookQuickViewModal();
  hookMobileDrawer();

  // Load and apply store settings
  loadAndApplySettings();

  // Initial Sync nav Badges
  syncNavBadges();

  // Route URL Listeners
  window.addEventListener('hashchange', routeApp);
  window.addEventListener('load', routeApp);
}

function getFallbackProducts() {
  return [
    {
      "id": 1,
      "slug": "reality-topographical-graphic",
      "name": "Reality Topographical Heavyweight Tee",
      "category": "Streetwear",
      "brand": "VORTEX",
      "price": 550,
      "discount": 0,
      "stock": 50,
      "colors": [
        { "name": "Carbon Black", "hex": "#1A1A1A" },
        { "name": "Off-White", "hex": "#F4F4F6" }
      ],
      "sizes": ["M", "L", "XL", "XXL"],
      "description": "Featuring our signature 'REALITY' bold italic screen-print framed by intricate topographical waves. Engineered with heavyweight 240+ GSM textile structures for a bold boxy drape and unparalleled comfort.",
      "specifications": {
        "Material": "100% Long-Staple Organic Cotton",
        "Weight": "240 GSM (Heavyweight)",
        "Fit": "Tailored Boxy Fit",
        "Origin": "Bangladesh",
        "Care": "Machine wash cold inside out, dry flat"
      },
      "images": ["reality_graphic"],
      "featured": true,
      "bestseller": true
    },
    {
      "id": 2,
      "slug": "hope-never-quits-warped",
      "name": "Hope Never Quits Warped Tee",
      "category": "Streetwear",
      "brand": "VORTEX",
      "price": 550,
      "discount": 0,
      "stock": 45,
      "colors": [
        { "name": "Carbon Black", "hex": "#1A1A1A" },
        { "name": "Off-White", "hex": "#F4F4F6" }
      ],
      "sizes": ["M", "L", "XL", "XXL"],
      "description": "Embody pure resilience with the 'HOPE NEVER QUITS' warped cream-on-black typography print. Designed with dropped shoulders and thick collar ribbing for maximum structural drape.",
      "specifications": {
        "Material": "100% Premium Combed Cotton",
        "Weight": "240 GSM (Heavyweight)",
        "Fit": "Oversized / Dropped Shoulder",
        "Origin": "Bangladesh",
        "Care": "Cold wash, air dry recommended"
      },
      "images": ["hope_never_quits"],
      "featured": true,
      "bestseller": false
    },
    {
      "id": 3,
      "slug": "great-things-take-time",
      "name": "Great Things Take Time Geometric Tee",
      "category": "Minimalist",
      "brand": "AURA",
      "price": 550,
      "discount": 0,
      "stock": 60,
      "colors": [
        { "name": "Off-White", "hex": "#F4F4F6" },
        { "name": "Carbon Black", "hex": "#1A1A1A" }
      ],
      "sizes": ["S", "M", "L", "XL"],
      "description": "A minimalist statement piece featuring the mantra 'GREAT THINGS TAKE TIME' set in a distorted high-contrast geometric block. Crafted from double-combed long-staple cotton for a smooth silk-like touch.",
      "specifications": {
        "Material": "90% Supima Cotton, 10% Modal",
        "Weight": "210 GSM (Mediumweight)",
        "Fit": "Regular European Fit",
        "Origin": "Bangladesh",
        "Care": "Machine wash cold, reshape while damp"
      },
      "images": ["great_things"],
      "featured": true,
      "bestseller": true
    },
    {
      "id": 4,
      "slug": "think-outside-the-box",
      "name": "Think Outside The Box Isometric Tee",
      "category": "Minimalist",
      "brand": "AURA",
      "price": 550,
      "discount": 0,
      "stock": 40,
      "colors": [
        { "name": "Off-White", "hex": "#F4F4F6" },
        { "name": "Carbon Black", "hex": "#1A1A1A" }
      ],
      "sizes": ["S", "M", "L", "XL"],
      "description": "An intelligent typographic construct forming a 3D isometric cube that reads 'THINK OUTSIDE THE BOX'. Clean straight hem and subtle side slits provide a smart-casual silhouette.",
      "specifications": {
        "Material": "100% Cotton",
        "Weight": "220 GSM (Midweight)",
        "Fit": "Relaxed Straight Fit",
        "Origin": "Bangladesh",
        "Care": "Dry clean or hand wash cold"
      },
      "images": ["think_outside"],
      "featured": false,
      "bestseller": true
    },
    {
      "id": 5,
      "slug": "starry-sky-astrophile",
      "name": "Starry Sky Astrophile Graphic Tee",
      "category": "Streetwear",
      "brand": "VORTEX",
      "price": 550,
      "discount": 0,
      "stock": 35,
      "colors": [
        { "name": "Carbon Black", "hex": "#1A1A1A" },
        { "name": "Off-White", "hex": "#F4F4F6" }
      ],
      "sizes": ["M", "L", "XL", "XXL"],
      "description": "A stunning fusion of urban streetwear and Van Gogh's impressionist waves. Features striking 'STARRY SKY' typography alongside the poetic message 'Life may always have regret but future is still good'.",
      "specifications": {
        "Material": "100% Texas Open-End Cotton",
        "Weight": "240 GSM (Heavyweight)",
        "Fit": "Regular Retro Fit",
        "Origin": "Bangladesh",
        "Care": "Wash cold, high tumble heat for vintage fade"
      },
      "images": ["starry_sky"],
      "featured": false,
      "bestseller": false
    },
    {
      "id": 6,
      "slug": "the-more-you-learn",
      "name": "The More You Learn Skyline Tee",
      "category": "Streetwear",
      "brand": "VORTEX",
      "price": 550,
      "discount": 0,
      "stock": 30,
      "colors": [
        { "name": "Carbon Black", "hex": "#1A1A1A" },
        { "name": "Off-White", "hex": "#F4F4F6" }
      ],
      "sizes": ["M", "L", "XL", "XXL"],
      "description": "A bold vertical-split cityscape visual showcasing a golden sunset over metropolitan skyscrapers, offset by the inspiring phrase 'THE MORE YOU LEARN, THE MORE YOU CAN'.",
      "specifications": {
        "Material": "100% Combed Cotton",
        "Weight": "220 GSM (Midweight)",
        "Fit": "Flowing Oversized Fit",
        "Origin": "Bangladesh",
        "Care": "Hand wash only, dry flat"
      },
      "images": ["the_more"],
      "featured": true,
      "bestseller": true
    }
  ];
}

initApp();
