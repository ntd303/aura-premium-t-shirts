import { renderTShirtSVG } from '../tshirt-renderer.js';
import { loadAndApplySettings } from '../app.js';

// Global Admin State
let isAuthorized = false;
let adminProducts = [];
let activeTab = 'catalog'; // 'catalog', 'add-product', 'designer'
let editingProduct = null; // Currently selected product for detailed designer modifications

// Designer State
let designSettings = {
  imageSrc: 'reality_graphic',
  xOffset: 150,
  yOffset: 135,
  scale: 1.0,
  rotation: 0,
  opacity: 1.0,
  customText: '',
  textColor: '#FFFFFF',
  textSize: 14,
  fontFamily: 'Space Grotesk',
  allOverPrint: false,
  baseColorHex: '#1A1A1A'
};

export function renderAdminPage(container, showToast) {
  // Try to load state
  async function fetchCatalog() {
    try {
      let fetched = false;
      try {
        const { supabase } = await import('../supabase.js');
        const { data, error } = await supabase.from('products').select('*').order('id', { ascending: true });
        if (!error && data && data.length > 0) {
          adminProducts = data.map(row => ({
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
            bestseller: !!row.bestseller,
            allOverPrint: !!row.alloverprint || !!row.allOverPrint,
            options: typeof row.options === 'string' ? JSON.parse(row.options) : row.options
          }));
          fetched = true;
        }
      } catch (sbErr) {
        console.error('Failed to fetch admin products from Supabase directly:', sbErr);
      }

      if (!fetched) {
        const response = await fetch('/api/products');
        if (response.ok) {
          adminProducts = await response.json();
        }
      }
    } catch (err) {
      console.error('Error fetching admin products:', err);
    }
  }

  function renderPage() {
    // If not authorized, show beautiful lockscreen gate
    if (!isAuthorized) {
      container.innerHTML = `
        <div class="max-w-md mx-auto py-24 px-4 sm:px-6">
          <div class="glass-card p-8 border border-white/5 space-y-6 text-center animate-fade-in">
            <div class="inline-flex p-3.5 rounded-full bg-[#0E45EB]/10 text-[#0E45EB] border border-[#0E45EB]/20 mb-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-alert"><path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z"/><path d="M12 8v4"/><path d="M12 16h.01"/></svg>
            </div>
            
            <div class="space-y-1.5">
              <h2 class="font-display font-bold text-xl text-white tracking-tight">ADMIN CONSOLE SECURE ACCESS</h2>
              <p class="text-xs text-gray-400 font-sans">Authorized operators only. Enter standard administrative credential below.</p>
            </div>

            <div class="space-y-3 pt-2 text-left">
              <label class="block text-[10px] font-mono uppercase tracking-wider text-gray-500">Security Clearance Key</label>
              <div class="relative">
                <input type="password" id="admin-secret-key" placeholder="Enter security passphrase..." class="w-full px-4 py-3 rounded-lg bg-black border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-[#0E45EB]" />
              </div>
            </div>

            <button id="admin-login-btn" class="w-full py-3 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] text-xs font-semibold tracking-wider font-display text-white transition-all uppercase cursor-pointer">
              Decrypt Dashboard
            </button>
            
            <p class="text-[9px] text-gray-600 font-mono">SECURE LAYER V1.4 • DEFAULT PASSCODE: 1234</p>
          </div>
        </div>
      `;

      // Bind login handlers
      const input = container.querySelector('#admin-secret-key');
      const btn = container.querySelector('#admin-login-btn');
      
      const attemptLogin = () => {
        if (input.value === '1234' || input.value.trim().toLowerCase() === 'admin') {
          isAuthorized = true;
          showToast('Administrative authorization granted.');
          renderPage();
        } else {
          showToast('Access denied. Invalid credentials passphrase.');
        }
      };

      if (btn) btn.onclick = attemptLogin;
      if (input) {
        input.onkeydown = (e) => {
          if (e.key === 'Enter') attemptLogin();
        };
      }
      return;
    }

    // Authenticated View Layout
    container.innerHTML = `
      <section class="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in">
        
        <!-- Dashboard Header -->
        <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/12 pb-8 mb-10">
          <div>
            <div class="flex items-center gap-3">
              <h1 class="font-display font-black text-3xl text-white tracking-tight uppercase">
                ADMIN CORE ENGINE<span class="text-red-500">.</span>
              </h1>
              <span class="px-2.5 py-1 rounded bg-red-950/40 text-red-400 border border-red-800/20 font-mono text-[9px] font-bold">
                SYSTEM OPERATIONAL
              </span>
            </div>
            <p class="text-white/50 text-xs sm:text-sm mt-1.5 font-sans">
              Create new product collections, modify fabric catalogs, and edit custom T-shirt designs.
            </p>
          </div>

          <!-- Tab Navigation -->
          <div class="flex gap-1 bg-white/5 border border-white/12 p-1 rounded-lg font-display text-[10px] font-bold uppercase tracking-wider">
            <button id="tab-catalog-btn" class="px-4 py-2 rounded-md transition-all cursor-pointer ${activeTab === 'catalog' ? 'bg-[#0E45EB] text-white' : 'text-gray-400 hover:text-white'}">
              CATALOG LIST
            </button>
            <button id="tab-add-btn" class="px-4 py-2 rounded-md transition-all cursor-pointer ${activeTab === 'add-product' ? 'bg-[#0E45EB] text-white' : 'text-gray-400 hover:text-white'}">
              + ADD NEW PRODUCT
            </button>
            <button id="tab-designer-btn" class="px-4 py-2 rounded-md transition-all cursor-pointer ${activeTab === 'designer' ? 'bg-[#0E45EB] text-white' : 'text-gray-400 hover:text-white'}">
              ADVANCED DESIGN LAB
            </button>
            <button id="tab-settings-btn" class="px-4 py-2 rounded-md transition-all cursor-pointer ${activeTab === 'settings' ? 'bg-[#0E45EB] text-white' : 'text-gray-400 hover:text-white'}">
              ⚙ BRAND & SETTINGS
            </button>
          </div>
        </div>

        <!-- Render active tab content -->
        <div id="admin-content-stage">
          ${renderTabContent()}
        </div>

      </section>
    `;

    bindTabEvents();
    bindActionEvents();
  }

  // Render correct sub-page
  function renderTabContent() {
    if (activeTab === 'catalog') {
      return renderCatalogList();
    } else if (activeTab === 'add-product') {
      return renderAddProductForm();
    } else if (activeTab === 'designer') {
      return renderDesignerLab();
    } else if (activeTab === 'settings') {
      return renderStoreSettingsTab();
    }
    return '';
  }

  // 1. CATALOG TAB
  function renderCatalogList() {
    if (adminProducts.length === 0) {
      return `
        <div class="py-20 text-center space-y-4">
          <div class="animate-spin inline-block w-8 h-8 border-4 border-t-[#0E45EB] border-white/5 rounded-full"></div>
          <p class="text-xs text-gray-500 font-mono">Syncing server database schema...</p>
        </div>
      `;
    }

    return `
      <div class="space-y-6">
        <div class="flex justify-between items-center">
          <h3 class="font-display font-semibold text-sm text-gray-300 uppercase tracking-widest">ACTIVE STORE CATALOG (${adminProducts.length} PRODUCTS)</h3>
        </div>

        <div class="overflow-x-auto rounded-xl border border-white/5 bg-white/[0.01]">
          <table class="w-full text-left font-sans text-xs border-collapse">
            <thead>
              <tr class="bg-white/5 border-b border-white/5 text-[10px] font-mono uppercase text-gray-400 tracking-wider">
                <th class="p-4 w-16">Preview</th>
                <th class="p-4">Name / Slug</th>
                <th class="p-4">Category</th>
                <th class="p-4">Brand</th>
                <th class="p-4">Base Price</th>
                <th class="p-4">Stock</th>
                <th class="p-4">Colors</th>
                <th class="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5 text-gray-300">
              ${adminProducts.map(p => {
                const finalPrice = p.price * (1 - p.discount / 100);
                const colorStr = p.colors.map(c => c.name).join(', ');
                return `
                  <tr class="hover:bg-white/[0.02] transition-colors">
                    <td class="p-4">
                      <div class="w-12 h-12 rounded bg-black flex items-center justify-center p-1 border border-white/10">
                        ${renderTShirtSVG(p.colors[0]?.hex || '#1A1A1A', p.images[0], { width: '100%', height: '100%', interactive: false, allOverPrint: p.allOverPrint, ...(p.options || {}) })}
                      </div>
                    </td>
                    <td class="p-4">
                      <div class="font-semibold text-white text-sm">${p.name}</div>
                      <div class="text-[10px] text-gray-500 font-mono">${p.slug}</div>
                    </td>
                    <td class="p-4">
                      <span class="px-2 py-0.5 rounded bg-white/5 font-mono text-[10px]">${p.category}</span>
                    </td>
                    <td class="p-4 font-mono text-gray-400">${p.brand}</td>
                    <td class="p-4 font-semibold text-white">
                      ৳${finalPrice.toFixed(2)} 
                      ${p.discount > 0 ? `<span class="text-[9px] text-red-400 line-through block">৳${p.price.toFixed(2)}</span>` : ''}
                    </td>
                    <td class="p-4">
                      <span class="${p.stock < 15 ? 'text-amber-400 font-semibold' : 'text-gray-300'} font-mono">${p.stock} units</span>
                    </td>
                    <td class="p-4 max-w-xs truncate" title="${colorStr}">${colorStr}</td>
                    <td class="p-4 text-right space-x-2">
                      <button class="edit-designer-btn px-3 py-1.5 rounded bg-[#0E45EB]/10 border border-[#0E45EB]/30 text-[#60A5FA] hover:bg-[#0E45EB] hover:text-white transition-all text-[10px] font-bold font-display uppercase tracking-wider cursor-pointer" data-id="${p.id}">
                        EDIT DESIGN
                      </button>
                      <button class="edit-price-btn px-3 py-1.5 rounded bg-amber-950/40 border border-amber-800/30 text-amber-400 hover:bg-amber-600 hover:text-white transition-all text-[10px] font-bold font-display uppercase tracking-wider cursor-pointer" data-id="${p.id}" data-price="${p.price}">
                        EDIT PRICE
                      </button>
                      <button class="delete-product-btn px-3 py-1.5 rounded bg-red-950/40 border border-red-800/30 text-red-400 hover:bg-red-600 hover:text-white transition-all text-[10px] font-bold font-display uppercase tracking-wider cursor-pointer" data-id="${p.id}">
                        DELETE
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // 2. ADD PRODUCT FORM TAB
  function renderAddProductForm() {
    return `
      <div class="glass-card border border-white/5 p-8 max-w-3xl mx-auto space-y-6">
        <h3 class="font-display font-bold text-lg text-white uppercase tracking-wider pb-4 border-b border-white/5">DEPLOY NEW PRODUCT TO CATALOG</h3>
        
        <form id="add-product-form" class="space-y-6 text-xs font-sans">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Product Name *</label>
              <input type="text" id="p-name" required placeholder="e.g. Cyberpunk Overlock Tee" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
            </div>
            
            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Brand Name *</label>
              <input type="text" id="p-brand" required placeholder="AURA or VORTEX" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Category *</label>
              <select id="p-category" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]">
                <option value="Streetwear">Streetwear</option>
                <option value="Minimalist">Minimalist</option>
                <option value="Performance">Performance</option>
                <option value="Retro">Retro</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Price (৳) *</label>
              <input type="number" id="p-price" required min="1" value="550" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB] font-mono" />
            </div>

            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Initial Stock *</label>
              <input type="number" id="p-stock" required min="1" value="50" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB] font-mono" />
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Discount Percentage (%)</label>
              <input type="number" id="p-discount" min="0" max="100" value="0" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB] font-mono" />
            </div>

            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Base Design Asset / Template Key *</label>
              <select id="p-image" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]">
                <option value="reality_graphic">Reality Topographical Wave</option>
                <option value="hope_never_quits">Hope Never Quits Warped Print</option>
                <option value="great_things">Great Things Take Time</option>
                <option value="think_outside">Think Outside Isometric Cube</option>
                <option value="starry_sky">Starry Sky Astrophile Skyline</option>
                <option value="the_more">The More You Learn Golden Sunset</option>
              </select>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Product Fabric Colors * (Separated by comma, format: Name:HEX)</label>
            <input type="text" id="p-colors" required value="Carbon Black:#1A1A1A, Off-White:#F4F4F6, Electric Blue:#0E45EB" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB] font-mono" />
            <p class="text-[9px] text-gray-500">Add multiple colors. Example: Carbon Black:#1A1A1A, Steel Gray:#888888</p>
          </div>

          <div class="space-y-1.5">
            <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Sizes Available</label>
            <div class="flex gap-4 pt-1">
              <label class="flex items-center gap-2 cursor-pointer text-white">
                <input type="checkbox" name="p-sizes" value="S" checked class="accent-[#0E45EB]" /> S
              </label>
              <label class="flex items-center gap-2 cursor-pointer text-white">
                <input type="checkbox" name="p-sizes" value="M" checked class="accent-[#0E45EB]" /> M
              </label>
              <label class="flex items-center gap-2 cursor-pointer text-white">
                <input type="checkbox" name="p-sizes" value="L" checked class="accent-[#0E45EB]" /> L
              </label>
              <label class="flex items-center gap-2 cursor-pointer text-white">
                <input type="checkbox" name="p-sizes" value="XL" checked class="accent-[#0E45EB]" /> XL
              </label>
              <label class="flex items-center gap-2 cursor-pointer text-white">
                <input type="checkbox" name="p-sizes" value="XXL" checked class="accent-[#0E45EB]" /> XXL
              </label>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Product Description *</label>
            <textarea id="p-desc" required rows="3" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="Explain the textile, print style, weight, drape memory, and construction..."></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Fabric Material Specification</label>
              <input type="text" id="p-spec-material" value="100% Cotton Heavyweight Jersey" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
            </div>
            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Fabric Weight Specification</label>
              <input type="text" id="p-spec-weight" value="240 GSM (Ultra Heavyweight)" class="w-full px-3.5 py-2.5 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
            </div>
          </div>

          <button type="submit" class="w-full py-4 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] text-xs font-bold font-display tracking-wider text-white transition-all uppercase cursor-pointer">
            Publish To Active Catalog
          </button>
        </form>
      </div>
    `;
  }

  // 3. DESIGNER TAB
  function renderDesignerLab() {
    if (!editingProduct) {
      return `
        <div class="glass-card border border-white/5 p-12 text-center max-w-xl mx-auto space-y-4">
          <div class="p-3 bg-white/5 rounded-full inline-flex text-gray-400 border border-white/10">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-tshirt"><path d="M6 18V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z"/><path d="M18 6h2a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-2"/><path d="M6 6H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h2"/><path d="M10 4a2 2 0 0 1 4 0"/></svg>
          </div>
          <h3 class="font-display font-semibold text-white text-base">NO PRODUCT CHOSEN FOR DESIGN EDITING</h3>
          <p class="text-xs text-gray-400 font-sans">Return to the "CATALOG LIST" tab, and click "EDIT DESIGN" next to any product to load its geometry and customize its graphic layout.</p>
          <button id="go-to-catalog-tab-btn" class="px-5 py-2.5 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] text-[10px] font-bold font-display uppercase tracking-wider text-white transition-all cursor-pointer">
            BROWSE CATALOG
          </button>
        </div>
      `;
    }

    return `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        <!-- Live T-Shirt Visual Preview -->
        <div class="lg:col-span-5 rounded-2xl bg-white/[0.01] border border-white/5 p-8 flex flex-col items-center justify-center relative shadow-2xl overflow-hidden min-h-[450px]">
          <div class="absolute inset-0 bg-gradient-to-tr from-[#0E45EB]/5 to-transparent opacity-50"></div>
          
          <!-- Miniature product card overlay -->
          <div class="absolute top-4 left-4 z-10 px-3 py-1.5 rounded bg-black/60 border border-white/10 font-mono text-[10px] text-gray-400">
            EDITING: <span class="text-white font-bold">${editingProduct.name}</span>
          </div>

          <div class="w-full h-[320px] flex items-center justify-center relative z-10" id="designer-svg-container">
            ${renderTShirtSVG(designSettings.baseColorHex, designSettings.imageSrc, {
              width: '100%',
              height: '100%',
              allOverPrint: designSettings.allOverPrint,
              xOffset: designSettings.xOffset,
              yOffset: designSettings.yOffset,
              scale: designSettings.scale,
              rotation: designSettings.rotation,
              opacity: designSettings.opacity,
              customText: designSettings.customText,
              textColor: designSettings.textColor,
              textSize: designSettings.textSize,
              fontFamily: designSettings.fontFamily
            })}
          </div>

          <!-- Quick color selector under preview -->
          <div class="flex gap-2.5 mt-6 z-10">
            ${editingProduct.colors.map(col => `
              <button class="designer-color-preview-btn w-7 h-7 rounded-full border border-white/10 block hover:scale-110 transition-transform ${col.hex === designSettings.baseColorHex ? 'ring-2 ring-[#0E45EB] ring-offset-2 ring-offset-black scale-110' : ''}" style="background-color: ${col.hex}" data-hex="${col.hex}" title="${col.name}"></button>
            `).join('')}
          </div>
        </div>

        <!-- Designer Controls Form -->
        <div class="lg:col-span-7 glass-card p-6 border border-white/5 space-y-6">
          <div class="border-b border-white/5 pb-4">
            <h3 class="font-display font-bold text-base text-white uppercase tracking-wider">GEOMETRIC DESIGN CONTROLLER</h3>
            <p class="text-gray-400 text-[11px] mt-1">Calibrate artwork scale, coordinate positions, text watermarks, or paste custom branding assets.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 font-sans text-xs">
            
            <!-- Graphic template/link -->
            <div class="space-y-1.5">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Graphic Source Asset</label>
              <select id="ds-source" class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]">
                <option value="reality_graphic">Reality Topographical Wave</option>
                <option value="hope_never_quits">Hope Never Quits Warped Print</option>
                <option value="great_things">Great Things Take Time</option>
                <option value="think_outside">Think Outside Isometric Cube</option>
                <option value="starry_sky">Starry Sky Astrophile Skyline</option>
                <option value="the_more">The More You Learn Golden Sunset</option>
                <option value="custom_link">Enter Custom URL / Base64</option>
              </select>
            </div>

            <!-- Custom URL input (conditional) -->
            <div class="space-y-1.5" id="custom-src-wrapper">
              <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Custom Graphic Path / Image Base64</label>
              <input type="text" id="ds-custom-src" placeholder="Paste data:image or web URL..." class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
            </div>

          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 font-mono text-[11px] text-gray-400">
            
            <!-- Position coordinates -->
            <div class="space-y-4">
              <div>
                <div class="flex justify-between items-center mb-1">
                  <span>Horizontal Axis (X):</span>
                  <span class="text-white font-bold" id="ds-x-val">${designSettings.xOffset}px</span>
                </div>
                <input type="range" id="ds-x" min="20" max="280" value="${designSettings.xOffset}" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#0E45EB]" />
              </div>

              <div>
                <div class="flex justify-between items-center mb-1">
                  <span>Vertical Axis (Y):</span>
                  <span class="text-white font-bold" id="ds-y-val">${designSettings.yOffset}px</span>
                </div>
                <input type="range" id="ds-y" min="20" max="280" value="${designSettings.yOffset}" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#0E45EB]" />
              </div>

              <div>
                <div class="flex justify-between items-center mb-1">
                  <span>Artwork Scale Ratio:</span>
                  <span class="text-white font-bold" id="ds-scale-val">${designSettings.scale.toFixed(2)}x</span>
                </div>
                <input type="range" id="ds-scale" min="0.2" max="3.0" step="0.05" value="${designSettings.scale}" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#0E45EB]" />
              </div>
            </div>

            <!-- Angle & opacity adjustments -->
            <div class="space-y-4">
              <div>
                <div class="flex justify-between items-center mb-1">
                  <span>Graphic Rotation:</span>
                  <span class="text-white font-bold" id="ds-rotation-val">${designSettings.rotation}°</span>
                </div>
                <input type="range" id="ds-rotation" min="-180" max="180" step="5" value="${designSettings.rotation}" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#0E45EB]" />
              </div>

              <div>
                <div class="flex justify-between items-center mb-1">
                  <span>Alpha Opacity:</span>
                  <span class="text-white font-bold" id="ds-opacity-val">${Math.round(designSettings.opacity * 100)}%</span>
                </div>
                <input type="range" id="ds-opacity" min="0.1" max="1.0" step="0.05" value="${designSettings.opacity}" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#0E45EB]" />
              </div>

              <div class="pt-2">
                <label class="flex items-center gap-2.5 cursor-pointer text-white font-sans text-xs">
                  <input type="checkbox" id="ds-all-over" ${designSettings.allOverPrint ? 'checked' : ''} class="accent-[#0E45EB] w-4 h-4 rounded" /> 
                  <div>
                    <span class="font-bold block text-white text-[11px] font-mono">Enable All-Over Print</span>
                    <span class="text-[9px] text-gray-500 block font-sans">Expands artwork parameters to repeat across the torso.</span>
                  </div>
                </label>
              </div>
            </div>

          </div>

          <!-- Custom Text Overlay / Branding Typography -->
          <div class="border-t border-white/5 pt-5 space-y-4 font-sans text-xs">
            <h4 class="font-display font-semibold text-xs text-white uppercase tracking-wider">Dynamic Text Watermark</h4>
            
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div class="sm:col-span-2 space-y-1.5">
                <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Watermark Text</label>
                <input type="text" id="ds-text" value="${designSettings.customText}" placeholder="e.g. TOKYO / HEAVY DIVISION" class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB]" />
              </div>

              <div class="space-y-1.5">
                <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Font Selection</label>
                <select id="ds-font" class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB] font-mono">
                  <option value="Inter" ${designSettings.fontFamily === 'Inter' ? 'selected' : ''}>Inter (Sans)</option>
                  <option value="Space Grotesk" ${designSettings.fontFamily === 'Space Grotesk' ? 'selected' : ''}>Space Grotesk</option>
                  <option value="JetBrains Mono" ${designSettings.fontFamily === 'JetBrains Mono' ? 'selected' : ''}>JetBrains Mono</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div class="space-y-1.5">
                <label class="block text-[10px] font-mono text-gray-400 uppercase tracking-wider">Text Color HEX</label>
                <input type="text" id="ds-text-color" value="${designSettings.textColor}" class="w-full px-3 py-2 rounded-lg bg-black border border-white/10 text-white focus:outline-none focus:border-[#0E45EB] font-mono" />
              </div>

              <div class="space-y-1.5 col-span-2">
                <div class="flex justify-between items-center mb-1 text-[10px] font-mono text-gray-400">
                  <span>Text Sizing:</span>
                  <span class="text-white font-bold">${designSettings.textSize}px</span>
                </div>
                <input type="range" id="ds-text-size" min="8" max="32" value="${designSettings.textSize}" class="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#0E45EB] mt-1.5" />
              </div>
            </div>
          </div>

          <div class="border-t border-white/5 pt-5 flex gap-3">
            <button id="save-design-btn" class="flex-1 py-3.5 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] text-xs font-bold font-display tracking-wider text-white transition-all uppercase flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#0E45EB]/20">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-save"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
              Deploy & Sync Catalog
            </button>
            <button id="cancel-design-btn" class="px-6 py-3.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold font-display tracking-wider text-white transition-all uppercase cursor-pointer">
              Cancel
            </button>
          </div>
        </div>

      </div>
    `;
  }

  // 4. BRANDING & STORE SETTINGS TAB
  function renderStoreSettingsTab() {
    const settings = window.storeSettings || {
      storeName: "AURA",
      storeLogoText: "AURA",
      storeLogoIcon: "A",
      storeAccentColor: "#0E45EB",
      storeAccentColorHover: "#0832B5",
      storeDescription: "We do not just print t-shirts; we sculpt them. Experience heavy 240+ GSM textile structures engineered with Texas Organic Supima and circular mulberry silk.",
      slogan: "Premium Engineered T-Shirts",
      contactPhone: "+880 171 234 5678",
      contactEmail: "support@aura.com",
      contactAddress: "Road 11, Banani, Block-C, Dhaka-1213, Bangladesh",
      telegramBotToken: "",
      telegramChatId: ""
    };

    return `
      <div class="glass-card p-8 border border-white/10 rounded-2xl max-w-4xl mx-auto space-y-8 animate-fade-in">
        <div class="border-b border-white/10 pb-4">
          <h2 class="font-display font-black text-xl text-white tracking-tight uppercase">⚙ BRAND & STORE CONFIGURATIONS</h2>
          <p class="text-xs text-gray-400 font-sans mt-1">Change any storefront element instantly. Manage brand name, color themes, contact details, and automated Telegram channel notifications on-the-fly.</p>
        </div>

        <form id="store-settings-form" class="space-y-6 text-xs font-mono">
          
          <!-- BRAND & LOGO SETTINGS -->
          <div class="space-y-4">
            <h3 class="text-[11px] font-bold text-[#60A5FA] uppercase tracking-wider font-display border-b border-white/5 pb-2">1. Brand Identification & Logo</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="space-y-1.5">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Store Name</label>
                <input type="text" id="set-store-name" required value="${settings.storeName || 'AURA'}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="e.g. AURA" />
              </div>
              <div class="space-y-1.5">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Logo Text</label>
                <input type="text" id="set-logo-text" required value="${settings.storeLogoText || 'AURA'}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="e.g. AURA" />
              </div>
              <div class="space-y-1.5">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Logo Icon Character(s)</label>
                <input type="text" id="set-logo-icon" required value="${settings.storeLogoIcon || 'A'}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="e.g. A" />
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Store Slogan / Slogan Title</label>
              <input type="text" id="set-store-slogan" required value="${settings.slogan || 'Premium Engineered T-Shirts'}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="e.g. Premium Engineered T-Shirts" />
            </div>

            <div class="space-y-1.5">
              <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Footer / Story Pitch Description</label>
              <textarea id="set-store-desc" required rows="3" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB] leading-relaxed">${settings.storeDescription || ''}</textarea>
            </div>
          </div>

          <!-- COLORS & THEMES -->
          <div class="space-y-4 pt-4 border-t border-white/5">
            <h3 class="text-[11px] font-bold text-[#60A5FA] uppercase tracking-wider font-display border-b border-white/5 pb-2">2. Color Customization</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Primary Accent Color (HEX)</label>
                <div class="flex gap-2">
                  <input type="color" id="set-accent-picker" value="${settings.storeAccentColor || '#0E45EB'}" class="w-10 h-10 bg-transparent border border-white/12 rounded cursor-pointer" />
                  <input type="text" id="set-accent-color" required value="${settings.storeAccentColor || '#0E45EB'}" class="flex-grow px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB] font-mono" placeholder="#0E45EB" />
                </div>
              </div>

              <div class="space-y-2">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Hover Accent Color (HEX)</label>
                <div class="flex gap-2">
                  <input type="color" id="set-hover-picker" value="${settings.storeAccentColorHover || '#0832B5'}" class="w-10 h-10 bg-transparent border border-white/12 rounded cursor-pointer" />
                  <input type="text" id="set-hover-color" required value="${settings.storeAccentColorHover || '#0832B5'}" class="flex-grow px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB] font-mono" placeholder="#0832B5" />
                </div>
              </div>
            </div>

            <!-- Quick Preset Swatches -->
            <div class="space-y-2">
              <span class="block text-[10px] text-gray-400 uppercase tracking-wider">Accent Theme Presets:</span>
              <div class="flex flex-wrap gap-2.5 pt-1">
                <button type="button" class="swatch-btn px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-sans flex items-center gap-1.5 cursor-pointer text-white" data-primary="#0E45EB" data-hover="#0832B5">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#0E45EB]"></span> Aura Indigo (Default)
                </button>
                <button type="button" class="swatch-btn px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-sans flex items-center gap-1.5 cursor-pointer text-white" data-primary="#7C3AED" data-hover="#5B21B6">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#7C3AED]"></span> Neon Cyber Purple
                </button>
                <button type="button" class="swatch-btn px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-sans flex items-center gap-1.5 cursor-pointer text-white" data-primary="#DC2626" data-hover="#991B1B">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#DC2626]"></span> Hot Crimson Red
                </button>
                <button type="button" class="swatch-btn px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-sans flex items-center gap-1.5 cursor-pointer text-white" data-primary="#059669" data-hover="#065F46">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#059669]"></span> Kinetic Forest Green
                </button>
                <button type="button" class="swatch-btn px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] font-sans flex items-center gap-1.5 cursor-pointer text-white" data-primary="#D97706" data-hover="#92400E">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#D97706]"></span> Heritage Gold Amber
                </button>
              </div>
            </div>
          </div>

          <!-- CONTACT COORDINATES -->
          <div class="space-y-4 pt-4 border-t border-white/5">
            <h3 class="text-[11px] font-bold text-[#60A5FA] uppercase tracking-wider font-display border-b border-white/5 pb-2">3. Corporate Coordinates & Contact Details</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Hotline Phone Call Numbers</label>
                <input type="text" id="set-contact-phone" required value="${settings.contactPhone || ''}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="+880 171 234 5678" />
              </div>
              <div class="space-y-1.5">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Concierge / Support Email Address</label>
                <input type="email" id="set-contact-email" required value="${settings.contactEmail || ''}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="support@brand.com" />
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Liaison Office Location Address (Dhaka)</label>
              <input type="text" id="set-contact-address" required value="${settings.contactAddress || ''}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" placeholder="Road 11, Banani, Dhaka, Bangladesh" />
            </div>
          </div>

          <!-- TELEGRAM NOTIFICATION DISPATCH -->
          <div class="space-y-4 pt-4 border-t border-white/5">
            <h3 class="text-[11px] font-bold text-[#60A5FA] uppercase tracking-wider font-display border-b border-white/5 pb-2">4. Automated Telegram Order Notification (Telegram Bot)</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Telegram Bot Token API</label>
                <input type="text" id="set-telegram-token" value="${settings.telegramBotToken || ''}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB] font-mono" placeholder="e.g. 123456789:ABCdefGhI..." />
              </div>
              <div class="space-y-1.5">
                <label class="block text-[10px] text-gray-400 uppercase tracking-wider">Telegram Group/Chat ID</label>
                <input type="text" id="set-telegram-chat" value="${settings.telegramChatId || ''}" class="w-full px-4 py-2.5 rounded-lg bg-black border border-white/12 text-white focus:outline-none focus:border-[#0E45EB] font-mono" placeholder="e.g. -10012345678" />
              </div>
            </div>
            <p class="text-[9px] text-gray-500 font-sans leading-relaxed">Enter your Telegram Bot Token and Chat ID to automatically receive customer COD order receipts directly on your Telegram app instantly.</p>
          </div>

          <div class="border-t border-white/10 pt-6">
            <button type="submit" class="w-full h-12 rounded-xl bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-bold tracking-widest text-white uppercase transition-colors cursor-pointer shadow-lg shadow-[#0E45EB]/20">
              DEPLOY BRAND SETTINGS & DYNAMIC BLUEPRINTS
            </button>
          </div>

        </form>
      </div>
    `;
  }

  // Bind top navbar tabs
  function bindTabEvents() {
    const catalogBtn = container.querySelector('#tab-catalog-btn');
    const addBtn = container.querySelector('#tab-add-btn');
    const designerBtn = container.querySelector('#tab-designer-btn');
    const settingsBtn = container.querySelector('#tab-settings-btn');

    if (catalogBtn) {
      catalogBtn.onclick = () => {
        activeTab = 'catalog';
        renderPage();
      };
    }
    if (addBtn) {
      addBtn.onclick = () => {
        activeTab = 'add-product';
        renderPage();
      };
    }
    if (designerBtn) {
      designerBtn.onclick = () => {
        activeTab = 'designer';
        renderPage();
      };
    }
    if (settingsBtn) {
      settingsBtn.onclick = () => {
        activeTab = 'settings';
        renderPage();
      };
    }
  }

  // Bind interactive actions inside catalog lists and forms
  function bindActionEvents() {
    // A. GO TO CATALOG BUTTON INSIDE DESIGNER
    const goCatalogBtn = container.querySelector('#go-to-catalog-tab-btn');
    if (goCatalogBtn) {
      goCatalogBtn.onclick = () => {
        activeTab = 'catalog';
        renderPage();
      };
    }

    // B. DELETE PRODUCT IN CATALOG
    const deleteBtns = container.querySelectorAll('.delete-product-btn');
    deleteBtns.forEach(btn => {
      btn.onclick = async () => {
        const id = parseInt(btn.getAttribute('data-id'));
        const pName = adminProducts.find(p => p.id === id)?.name || 'Product';
        
        if (confirm(`CRITICAL DELETION:\nAre you absolutely sure you want to remove "${pName}" from the storefront catalog?`)) {
          try {
            let deleted = false;
            try {
              const { supabase } = await import('../supabase.js');
              const { error } = await supabase.from('products').delete().eq('id', id);
              if (!error) {
                deleted = true;
              } else {
                console.error("Supabase direct delete error:", error);
              }
            } catch (sbErr) {
              console.error("Supabase direct delete failed:", sbErr);
            }

            const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
            if (deleted || res.ok) {
              showToast(`Catalog entry "${pName}" removed successfully from database.`);
              await fetchCatalog();
              renderPage();
            } else {
              showToast('Error removing product database item.');
            }
          } catch (err) {
            console.error(err);
            showToast('Unable to execute network deletion request.');
          }
        }
      };
    });

    // B2. EDIT PRICE IN CATALOG
    const editPriceBtns = container.querySelectorAll('.edit-price-btn');
    editPriceBtns.forEach(btn => {
      btn.onclick = async () => {
        const id = parseInt(btn.getAttribute('data-id'));
        const currentPrice = parseFloat(btn.getAttribute('data-price'));
        const pName = adminProducts.find(p => p.id === id)?.name || 'Product';
        
        const newPriceStr = prompt(`UPDATE PRICE:\nEnter new price (৳) for "${pName}":`, currentPrice);
        if (newPriceStr !== null) {
          const newPrice = parseFloat(newPriceStr);
          if (isNaN(newPrice) || newPrice <= 0) {
            showToast('Invalid price entered. Price must be a positive number.');
            return;
          }

          try {
            let updated = false;
            try {
              const { supabase } = await import('../supabase.js');
              const { error } = await supabase.from('products').update({ price: newPrice }).eq('id', id);
              if (!error) {
                updated = true;
              } else {
                console.error("Supabase direct price update error:", error);
              }
            } catch (sbErr) {
              console.error("Supabase direct price update failed:", sbErr);
            }

            const res = await fetch(`/api/products/${id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ price: newPrice })
            });

            if (updated || res.ok) {
              showToast(`Price updated successfully to ৳${newPrice} for "${pName}".`);
              await fetchCatalog();
              renderPage();
            } else {
              showToast('Error updating product price.');
            }
          } catch (err) {
            console.error(err);
            showToast('Unable to execute network price update request.');
          }
        }
      };
    });

    // C. TRIGGER EDIT DESIGN FOR SPECIFIC PRODUCT
    const editBtns = container.querySelectorAll('.edit-designer-btn');
    editBtns.forEach(btn => {
      btn.onclick = () => {
        const id = parseInt(btn.getAttribute('data-id'));
        const product = adminProducts.find(p => p.id === id);
        if (product) {
          editingProduct = product;
          
          // Populate designer settings from product or use defaults
          const opts = product.options || {};
          designSettings = {
            imageSrc: product.images[0] || 'reality_graphic',
            xOffset: opts.xOffset !== undefined ? opts.xOffset : 150,
            yOffset: opts.yOffset !== undefined ? opts.yOffset : 135,
            scale: opts.scale !== undefined ? opts.scale : 1.0,
            rotation: opts.rotation !== undefined ? opts.rotation : 0,
            opacity: opts.opacity !== undefined ? opts.opacity : 1.0,
            customText: opts.customText || '',
            textColor: opts.textColor || '#FFFFFF',
            textSize: opts.textSize || 14,
            fontFamily: opts.fontFamily || 'Space Grotesk',
            allOverPrint: product.allOverPrint || false,
            baseColorHex: product.colors[0]?.hex || '#1A1A1A'
          };
          
          activeTab = 'designer';
          renderPage();
        }
      };
    });

    // D. DYNAMIC INPUT CONTROLS INSIDE THE DESIGNER PANEL
    if (activeTab === 'designer' && editingProduct) {
      const srcSelect = container.querySelector('#ds-source');
      const customSrcInput = container.querySelector('#ds-custom-src');
      const customWrapper = container.querySelector('#custom-src-wrapper');
      
      const updateCustomWrapperVisibility = () => {
        if (srcSelect.value === 'custom_link') {
          customWrapper.style.display = 'block';
        } else {
          customWrapper.style.display = 'none';
        }
      };
      
      if (srcSelect && customWrapper) {
        // Set initial state
        const isPreset = ['reality_graphic', 'hope_never_quits', 'great_things', 'think_outside', 'starry_sky', 'the_more'].includes(designSettings.imageSrc);
        srcSelect.value = isPreset ? designSettings.imageSrc : 'custom_link';
        if (!isPreset && customSrcInput) {
          customSrcInput.value = designSettings.imageSrc;
        }
        updateCustomWrapperVisibility();

        srcSelect.onchange = () => {
          updateCustomWrapperVisibility();
          if (srcSelect.value !== 'custom_link') {
            designSettings.imageSrc = srcSelect.value;
          } else if (customSrcInput) {
            designSettings.imageSrc = customSrcInput.value || '';
          }
          updateLivePreview();
        };
      }

      if (customSrcInput) {
        customSrcInput.oninput = () => {
          designSettings.imageSrc = customSrcInput.value;
          updateLivePreview();
        };
      }

      // Slider mappings
      const sliders = [
        { id: '#ds-x', key: 'xOffset', suffix: 'px', labelId: '#ds-x-val', parse: parseInt },
        { id: '#ds-y', key: 'yOffset', suffix: 'px', labelId: '#ds-y-val', parse: parseInt },
        { id: '#ds-scale', key: 'scale', suffix: 'x', labelId: '#ds-scale-val', parse: parseFloat },
        { id: '#ds-rotation', key: 'rotation', suffix: '°', labelId: '#ds-rotation-val', parse: parseInt },
        { id: '#ds-opacity', key: 'opacity', suffix: '%', labelId: '#ds-opacity-val', parse: parseFloat, mult: 100 },
        { id: '#ds-text-size', key: 'textSize', suffix: 'px', parse: parseInt }
      ];

      sliders.forEach(slide => {
        const input = container.querySelector(slide.id);
        if (input) {
          input.oninput = () => {
            const val = slide.parse(input.value);
            designSettings[slide.key] = val;
            
            // Update textual label
            if (slide.labelId) {
              const label = container.querySelector(slide.labelId);
              if (label) {
                const displayVal = slide.mult ? Math.round(val * slide.mult) : (slide.suffix === 'x' ? val.toFixed(2) : val);
                label.innerText = `${displayVal}${slide.suffix}`;
              }
            }
            updateLivePreview();
          };
        }
      });

      // Text Overlays
      const txtInput = container.querySelector('#ds-text');
      if (txtInput) {
        txtInput.oninput = () => {
          designSettings.customText = txtInput.value;
          updateLivePreview();
        };
      }

      const fontSelect = container.querySelector('#ds-font');
      if (fontSelect) {
        fontSelect.onchange = () => {
          designSettings.fontFamily = fontSelect.value;
          updateLivePreview();
        };
      }

      const txtColor = container.querySelector('#ds-text-color');
      if (txtColor) {
        txtColor.oninput = () => {
          designSettings.textColor = txtColor.value;
          updateLivePreview();
        };
      }

      // All over toggle
      const allOverCheck = container.querySelector('#ds-all-over');
      if (allOverCheck) {
        allOverCheck.onchange = () => {
          designSettings.allOverPrint = allOverCheck.checked;
          updateLivePreview();
        };
      }

      // Color dots under preview
      const colorDots = container.querySelectorAll('.designer-color-preview-btn');
      colorDots.forEach(dot => {
        dot.onclick = () => {
          const hex = dot.getAttribute('data-hex');
          designSettings.baseColorHex = hex;
          
          // Style active dot Ring highlight
          colorDots.forEach(d => d.classList.remove('ring-2', 'ring-[#0E45EB]', 'ring-offset-2', 'ring-offset-black', 'scale-110'));
          dot.classList.add('ring-2', 'ring-[#0E45EB]', 'ring-offset-2', 'ring-offset-black', 'scale-110');
          
          updateLivePreview();
        };
      });

      // Save Design CTA
      const saveBtn = container.querySelector('#save-design-btn');
      if (saveBtn) {
        saveBtn.onclick = async () => {
          try {
            // Package update object matching product specifications layout
            const updatedProductData = {
              images: [designSettings.imageSrc],
              allOverPrint: designSettings.allOverPrint,
              options: {
                xOffset: designSettings.xOffset,
                yOffset: designSettings.yOffset,
                scale: designSettings.scale,
                rotation: designSettings.rotation,
                opacity: designSettings.opacity,
                customText: designSettings.customText,
                textColor: designSettings.textColor,
                textSize: designSettings.textSize,
                fontFamily: designSettings.fontFamily
              }
            };

            let updated = false;
            try {
              const { supabase } = await import('../supabase.js');
              const { error } = await supabase.from('products').update({
                images: updatedProductData.images,
                alloverprint: updatedProductData.allOverPrint,
                allOverPrint: updatedProductData.allOverPrint,
                options: updatedProductData.options
              }).eq('id', editingProduct.id);
              if (!error) {
                updated = true;
              } else {
                console.error("Supabase direct design update error:", error);
              }
            } catch (sbErr) {
              console.error("Supabase direct design update failed:", sbErr);
            }

            const res = await fetch(`/api/products/${editingProduct.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatedProductData)
            });

            if (updated || res.ok) {
              showToast(`T-Shirt Design geometry saved successfully for "${editingProduct.name}".`);
              editingProduct = null;
              activeTab = 'catalog';
              await fetchCatalog();
              renderPage();
            } else {
              showToast('Error syncing custom designs to backend.');
            }
          } catch (err) {
            console.error(err);
            showToast('Network error deploying custom design catalog assets.');
          }
        };
      }

      // Cancel Design CTA
      const cancelBtn = container.querySelector('#cancel-design-btn');
      if (cancelBtn) {
        cancelBtn.onclick = () => {
          editingProduct = null;
          activeTab = 'catalog';
          renderPage();
        };
      }
    }

    // E. ADD PRODUCT FORM ACTION DEPLOY
    const addForm = container.querySelector('#add-product-form');
    if (addForm) {
      addForm.onsubmit = async (e) => {
        e.preventDefault();
        
        try {
          // Parse sizes
          const sizesCheck = container.querySelectorAll('input[name="p-sizes"]:checked');
          const sizes = Array.from(sizesCheck).map(el => el.value);
          
          if (sizes.length === 0) {
            showToast('Failure: Please select at least one available T-shirt size option.');
            return;
          }

          // Parse fabric colors "Name:Hex"
          const rawColors = container.querySelector('#p-colors').value;
          const colors = rawColors.split(',').map(entry => {
            const [name, hex] = entry.split(':');
            return { name: name.trim(), hex: hex.trim() };
          }).filter(c => c.name && c.hex);

          if (colors.length === 0) {
            showToast('Failure: Provide at least one color value formatted as Name:HEX.');
            return;
          }

          const newProduct = {
            name: container.querySelector('#p-name').value.trim(),
            brand: container.querySelector('#p-brand').value.trim().toUpperCase(),
            category: container.querySelector('#p-category').value,
            price: parseFloat(container.querySelector('#p-price').value),
            stock: parseInt(container.querySelector('#p-stock').value),
            discount: parseFloat(container.querySelector('#p-discount').value || '0'),
            colors: colors,
            sizes: sizes,
            description: container.querySelector('#p-desc').value.trim(),
            specifications: {
              "Material": container.querySelector('#p-spec-material').value || "100% Cotton",
              "Weight": container.querySelector('#p-spec-weight').value || "240 GSM",
              "Fit": "Regular Tailored Fit",
              "Origin": "Bangladesh",
              "Care": "Cold machine wash, tumble low"
            },
            images: [container.querySelector('#p-image').value],
            featured: true,
            bestseller: false,
            options: {
              xOffset: 150,
              yOffset: 135,
              scale: 1.0,
              rotation: 0,
              opacity: 1.0,
              customText: '',
              textColor: '#FFFFFF',
              textSize: 14,
              fontFamily: 'Space Grotesk'
            }
          };

          let inserted = false;
          try {
            const { supabase } = await import('../supabase.js');
            const { data: idData, error: idError } = await supabase.from('products').select('id').order('id', { ascending: false }).limit(1);
            const maxId = (idData && idData.length > 0) ? idData[0].id : 0;
            const nextId = maxId + 1;
            
            newProduct.id = nextId;
            if (!newProduct.slug) {
              newProduct.slug = newProduct.name.toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/(^-|-$)+/g, "");
            }

            const { error } = await supabase.from('products').insert({
              id: newProduct.id,
              slug: newProduct.slug,
              name: newProduct.name,
              category: newProduct.category,
              brand: newProduct.brand,
              price: newProduct.price,
              discount: newProduct.discount,
              stock: newProduct.stock,
              colors: newProduct.colors,
              sizes: newProduct.sizes,
              description: newProduct.description,
              specifications: newProduct.specifications,
              images: newProduct.images,
              featured: newProduct.featured,
              bestseller: newProduct.bestseller,
              alloverprint: newProduct.allOverPrint || false,
              options: newProduct.options
            });

            if (!error) {
              inserted = true;
            } else {
              console.error("Supabase direct insert error:", error);
            }
          } catch (sbErr) {
            console.error("Supabase direct insert failed:", sbErr);
          }

          const res = await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newProduct)
          });

          if (inserted || res.ok) {
            showToast(`Product "${newProduct.name}" deployed to live catalog.`);
            activeTab = 'catalog';
            await fetchCatalog();
            renderPage();
          } else {
            showToast('Catalog deployment failed. Inspect console for system telemetry.');
          }
        } catch (err) {
          console.error(err);
          showToast('Network error deploying dynamic product to catalog.');
        }
      };
    }

    // D. STORE SETTINGS SAVE DEPLOY
    const settingsForm = container.querySelector('#store-settings-form');
    if (settingsForm) {
      // Color Picker Sync
      const accPicker = container.querySelector('#set-accent-picker');
      const accColor = container.querySelector('#set-accent-color');
      const hovPicker = container.querySelector('#set-hover-picker');
      const hovColor = container.querySelector('#set-hover-color');

      if (accPicker && accColor) {
        accPicker.oninput = () => { accColor.value = accPicker.value.toUpperCase(); };
        accColor.oninput = () => { if (/^#[0-9A-F]{6}$/i.test(accColor.value)) accPicker.value = accColor.value; };
      }
      if (hovPicker && hovColor) {
        hovPicker.oninput = () => { hovColor.value = hovPicker.value.toUpperCase(); };
        hovColor.oninput = () => { if (/^#[0-9A-F]{6}$/i.test(hovColor.value)) hovPicker.value = hovColor.value; };
      }

      // Swatches selection
      const swatches = container.querySelectorAll('.swatch-btn');
      swatches.forEach(sw => {
        sw.onclick = () => {
          const prim = sw.getAttribute('data-primary');
          const hov = sw.getAttribute('data-hover');
          if (accColor && accPicker) {
            accColor.value = prim;
            accPicker.value = prim;
          }
          if (hovColor && hovPicker) {
            hovColor.value = hov;
            hovPicker.value = hov;
          }
          showToast(`Preset theme selected. Click deploy to commit.`);
        };
      });

      settingsForm.onsubmit = async (e) => {
        e.preventDefault();
        const body = {
          storeName: container.querySelector('#set-store-name').value.trim(),
          storeLogoText: container.querySelector('#set-logo-text').value.trim(),
          storeLogoIcon: container.querySelector('#set-logo-icon').value.trim(),
          slogan: container.querySelector('#set-store-slogan').value.trim(),
          storeDescription: container.querySelector('#set-store-desc').value.trim(),
          storeAccentColor: container.querySelector('#set-accent-color').value.trim(),
          storeAccentColorHover: container.querySelector('#set-hover-color').value.trim(),
          contactPhone: container.querySelector('#set-contact-phone').value.trim(),
          contactEmail: container.querySelector('#set-contact-email').value.trim(),
          contactAddress: container.querySelector('#set-contact-address').value.trim(),
          telegramBotToken: container.querySelector('#set-telegram-token').value.trim(),
          telegramChatId: container.querySelector('#set-telegram-chat').value.trim()
        };

        try {
          let updated = false;
          try {
            const { supabase } = await import('../supabase.js');
            const { data: existingRows, error: checkError } = await supabase.from('store_settings').select('id').order('id', { ascending: true }).limit(1);
            
            const payload = {
              store_name: body.storeName,
              store_logo_text: body.storeLogoText,
              store_logo_icon: body.storeLogoIcon,
              slogan: body.slogan,
              store_description: body.storeDescription,
              store_accent_color: body.storeAccentColor,
              store_accent_color_hover: body.storeAccentColorHover,
              contact_phone: body.contactPhone,
              contact_email: body.contactEmail,
              contact_address: body.contactAddress,
              telegram_bot_token: body.telegramBotToken,
              telegram_chat_id: body.telegramChatId
            };

            let error = null;
            if (!checkError && existingRows && existingRows.length > 0) {
              const { error: updateError } = await supabase.from('store_settings').update(payload).eq('id', existingRows[0].id);
              error = updateError;
            } else {
              const { error: insertError } = await supabase.from('store_settings').insert(payload);
              error = insertError;
            }

            if (!error) {
              updated = true;
            } else {
              console.error("Supabase direct settings save error:", error);
            }
          } catch (sbErr) {
            console.error("Supabase direct settings save failed:", sbErr);
          }

          const res = await fetch('/api/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
          });

          if (updated || res.ok) {
            showToast('Brand settings successfully updated and deployed.');
            // Instantly re-apply settings without full page reload
            await loadAndApplySettings();
            renderPage();
          } else {
            showToast('Error syncing brand settings to backend.');
          }
        } catch (err) {
          console.error(err);
          showToast('Network error deploying branding settings.');
        }
      };
    }
  }

  // Interactive Live preview updates in designer
  function updateLivePreview() {
    const previewContainer = container.querySelector('#designer-svg-container');
    if (previewContainer) {
      previewContainer.innerHTML = renderTShirtSVG(designSettings.baseColorHex, designSettings.imageSrc, {
        width: '100%',
        height: '100%',
        allOverPrint: designSettings.allOverPrint,
        xOffset: designSettings.xOffset,
        yOffset: designSettings.yOffset,
        scale: designSettings.scale,
        rotation: designSettings.rotation,
        opacity: designSettings.opacity,
        customText: designSettings.customText,
        textColor: designSettings.textColor,
        textSize: designSettings.textSize,
        fontFamily: designSettings.fontFamily
      });
    }
  }

  // Initial Sync
  fetchCatalog().then(() => {
    renderPage();
  });

  return () => {
    // Cleanup handlers if any
  };
}
