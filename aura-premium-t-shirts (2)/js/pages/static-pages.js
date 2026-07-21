// ABOUT PAGE RENDERER
export function renderAboutPage(container, showToast) {
  const settings = window.storeSettings || { storeName: "AURA" };
  const storeNameUpper = (settings.storeName || "AURA").toUpperCase();

  container.innerHTML = `
    <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in space-y-20">
      
      <!-- Editorial Header -->
      <div class="text-center max-w-3xl mx-auto space-y-4">
        <div class="inline-flex items-center gap-2 px-3 py-1 border border-white/12 text-[10px] font-mono tracking-widest text-white/50 uppercase rounded">
          ${storeNameUpper} INC // BRAND ESSENCE
        </div>
        <h1 class="font-display font-black text-4xl sm:text-6xl text-white tracking-tight leading-none uppercase">
          MATERIAL ENGINEERING FOR THE MODERN UNIFORM<span class="text-[#0E45EB]">.</span>
        </h1>
        <p class="text-white/60 font-sans text-sm sm:text-base leading-relaxed">
          We believe the t-shirt is the single most important architectural garment in your daily rotation. It deserves absolute structural excellence.
        </p>
      </div>

      <!-- Feature Split Columns -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div class="space-y-6">
          <h2 class="font-display font-black text-2xl sm:text-3xl text-white tracking-tight uppercase">THE WEAVE PROTOCOL<span class="text-[#0E45EB]">.</span></h2>
          <p class="text-white/60 font-sans text-xs sm:text-sm leading-relaxed">
            Every ${settings.storeName || "AURA"} garment is knit from combed long-staple organic cotton. By separating short and uneven fibers, our spinners achieve yarn of incredible uniform thickness and density.
          </p>
          <p class="text-white/60 font-sans text-xs sm:text-sm leading-relaxed">
            The result is a fabric weight averaging 240 to 290 GSM (Grams per Square Meter) — providing a solid body weight that drapes beautifully without clinging, maintaining its boxy spatial volume across endless rotations.
          </p>
        </div>
        
        <div class="glass-card p-8 rounded-lg border border-white/12 space-y-4 font-mono text-xs">
          <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase pb-2 border-b border-white/12">TEXTILE BLUEPRINT METRICS</h3>
          <div class="space-y-3">
            <div class="flex justify-between border-b border-white/12 pb-2">
              <span class="text-white/40">Fiber Type</span>
              <span class="text-white font-semibold">Texas Organic Supima Cotton</span>
            </div>
            <div class="flex justify-between border-b border-white/12 pb-2">
              <span class="text-white/40">Yarn Count</span>
              <span class="text-white font-semibold">30s Double-Combed Thread</span>
            </div>
            <div class="flex justify-between border-b border-white/12 pb-2">
              <span class="text-white/40">Weave Structure</span>
              <span class="text-white font-semibold">Interlock Rib-Knit Circular</span>
            </div>
            <div class="flex justify-between border-b border-white/12 pb-2">
              <span class="text-white/40">Density weight</span>
              <span class="text-white font-semibold">Heavy 240+ GSM</span>
            </div>
            <div class="flex justify-between">
              <span class="text-white/40">Color fastness</span>
              <span class="text-white font-semibold">Class 4.5 Reactive Dye</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Sustainability & Circularity Block -->
      <div class="p-8 sm:p-12 bg-white/[0.01] border border-white/12 rounded-lg relative overflow-hidden">
        <div class="max-w-3xl space-y-6 relative z-10">
          <h2 class="font-display font-black text-2xl sm:text-3xl text-white tracking-tight uppercase">CIRCULAR COMMITMENT<span class="text-[#0E45EB]">.</span></h2>
          <p class="text-white/60 font-sans text-xs sm:text-sm leading-relaxed">
            True luxury must be sustainable. All our t-shirts are produced in zero-emission solar-powered mills located in northern Portugal and Japan. We track every garment’s carbon footprint from raw cotton bale to your wardrobe.
          </p>
          <p class="text-white/60 font-sans text-xs sm:text-sm leading-relaxed">
            By avoiding polyester blends, our 100% natural fiber cotton and mulberry silk garments remain fully biodegradable. When your t-shirt eventually completes its life cycle after decades of wear, we recycle it back into drop packaging pulp. Zero landfill, maximum utility.
          </p>
        </div>
      </div>

    </section>
  `;
}


// CONTACT PAGE RENDERER
export function renderContactPage(container, showToast) {
  const settings = window.storeSettings || {
    storeName: "AURA",
    contactPhone: "+880 171 234 5678",
    contactEmail: "support@aura.com",
    contactAddress: "Road 11, Banani, Block-C, Dhaka-1213, Bangladesh"
  };
  const storeNameUpper = (settings.storeName || "AURA").toUpperCase();

  container.innerHTML = `
    <section class="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-fade-in space-y-16">
      
      <!-- Header -->
      <div class="text-center max-w-2xl mx-auto space-y-2">
        <h1 class="font-display font-black text-3xl sm:text-5xl text-white tracking-tight uppercase">${storeNameUpper} COMMUNICATIONS<span class="text-[#0E45EB]">.</span></h1>
        <p class="text-white/40 text-xs sm:text-sm font-sans">Reach our support dispatch desk. Typical response times under 2 hours.</p>
      </div>

      <!-- Two Columns Split -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        <!-- Contact Form (7 columns) -->
        <div class="lg:col-span-7">
          <form id="contact-support-form" class="glass-card p-8 space-y-6">
            <h2 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/12 pb-4">Secure Help Ticket</h2>
            
            <div class="space-y-4 font-mono text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Your Name</label>
                  <input type="text" id="contact-name" required placeholder="John Doe" class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
                </div>
                <div>
                  <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Email Address</label>
                  <input type="email" id="contact-email" required placeholder="john.doe@company.com" class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
                </div>
              </div>

              <div>
                <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Message Subject</label>
                <input type="text" id="contact-subject" required placeholder="Order Tracking / Fabric specifications" class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]" />
              </div>

              <div>
                <label class="block text-[10px] uppercase tracking-wider text-white/50 mb-1.5 font-bold">Message Details</label>
                <textarea id="contact-message" rows="4" required placeholder="Detail your sizing queries or tracking numbers here..." class="w-full px-3.5 py-2.5 rounded-lg bg-[#050505] border border-white/12 text-white focus:outline-none focus:border-[#0E45EB]"></textarea>
              </div>
            </div>

            <button type="submit" class="w-full h-12 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-bold tracking-widest text-white uppercase transition-colors cursor-pointer">
              TRANSMIT SUPPORT TICKET
            </button>
          </form>
        </div>

        <!-- Coordinates Details Info (5 columns) -->
        <div class="lg:col-span-5 space-y-6 font-sans text-sm">
          <div class="glass-card p-6 space-y-6">
            <h3 class="font-display text-[11px] font-bold tracking-widest text-white uppercase border-b border-white/12 pb-4">Corporate Coordinates</h3>
            
            <div class="space-y-4 text-white/60 text-xs font-mono">
              <div>
                <p class="text-[10px] uppercase tracking-wider text-white/40">${storeNameUpper} HQ (Europe)</p>
                <p class="font-bold text-white text-sm font-display mb-1">${settings.storeName || "AURA"} Textile Labs SL</p>
                <p>Rua de Santa Catarina 42, Porto, Portugal</p>
              </div>
              
              <div>
                <p class="text-[10px] uppercase tracking-wider text-white/40">Liaison Office (Dhaka)</p>
                <p class="font-bold text-white text-sm font-display mb-1">${settings.storeName || "AURA"} Bangladesh Inward Operations</p>
                <p>${settings.contactAddress || "Road 11, Banani, Block-C, Dhaka-1213, Bangladesh"}</p>
              </div>

              <div class="grid grid-cols-2 gap-4 border-t border-white/12 pt-4 text-[10px]">
                <div>
                  <p class="text-white/30">EMAIL SUPPORT</p>
                  <p class="text-white hover:text-[#0E45EB] font-bold mt-1"><a href="mailto:${settings.contactEmail || "support@aura.com"}">${settings.contactEmail || "support@aura.com"}</a></p>
                </div>
                <div>
                  <p class="text-white/30">HOTLINE CALLS</p>
                  <p class="text-white font-bold mt-1">${settings.contactPhone || "+880 171 234 5678"}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Live Office Hours Indicator -->
          <div class="glass-card p-5 rounded-lg border border-white/12 flex items-center gap-4 text-xs text-white/50 font-sans">
            <span class="w-2.5 h-2.5 rounded-full bg-green-500 animate-ping flex-shrink-0"></span>
            <p>Our Banani liaison customer hotline is currently <strong>OPERATIONAL & LIVE</strong>. Reach us via phone call or submit a help ticket for instant response.</p>
          </div>
        </div>

      </div>
    </section>
  `;

  hookContactEvents(container, showToast);
}

function hookContactEvents(container, showToast) {
  const form = container.querySelector('#contact-support-form');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const name = container.querySelector('#contact-name').value;
      const email = container.querySelector('#contact-email').value;
      
      showToast(`Help Ticket submitted successfully! A support engineer will reply to ${email} shortly.`);
      form.reset();
    };
  }
}


// 404 PAGE RENDERER
export function render404Page(container) {
  container.innerHTML = `
    <section class="py-24 max-w-xl mx-auto px-4 text-center space-y-6 animate-fade-in">
      <h1 class="font-display font-black text-8xl text-white tracking-tight leading-none">
        404<span class="text-[#0E45EB]">.</span>
      </h1>
      <div class="space-y-1">
        <h2 class="font-display font-black text-xl text-white uppercase tracking-wider">OUT OF BOUNDS</h2>
        <p class="text-white/50 text-xs font-mono max-w-sm mx-auto mt-2">The coordinates you input do not map to any active collections or structural blueprints.</p>
      </div>
      <div class="flex justify-center gap-4 pt-4">
        <a href="#/shop" class="px-6 py-2.5 rounded-lg bg-[#0E45EB] hover:bg-[#0832B5] font-display text-xs font-bold tracking-widest text-white uppercase">
          BROWSE SHOP
        </a>
        <a href="#/" class="px-6 py-2.5 rounded-lg border border-white/12 hover:bg-white/5 font-display text-xs font-bold tracking-widest text-white uppercase">
          GO TO HOME
        </a>
      </div>
    </section>
  `;
}
