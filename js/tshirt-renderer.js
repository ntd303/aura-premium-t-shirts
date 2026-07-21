/**
 * AURA Premium T-Shirt Interactive SVG Rendering Engine
 * Generates responsive, high-end vector flat-lay graphics with realistic creases,
 * shading overlays, and dynamic design motifs.
 */

export function renderTShirtSVG(colorHex, designType = 'signature_crown', options = {}) {
  const { 
    width = '100%', 
    height = '100%', 
    showShadow = true, 
    interactive = true, 
    allOverPrint = false,
    xOffset = 150,
    yOffset = 135,
    scale = 1.0,
    rotation = 0,
    opacity = 1.0,
    customText = '',
    textYOffset = 185,
    textSize = 14,
    textColor: customTextCol = '',
    fontFamily = 'Space Grotesk'
  } = options;
  
  const isLight = (colorHex === '#F4F4F6' || colorHex === '#E5E5E0' || colorHex === '#FFFFFF');
  const textColor = isLight ? '#1A1A1A' : '#F4F4F6';
  const accentColor = isLight ? '#0E45EB' : '#60A5FA';

  // Custom design prints based on brand motifs
  let graphicOverlay = '';
  if (designType === 'signature_crown') {
    // Elegant minimalist luxury crown
    graphicOverlay = `
      <g transform="translate(138, 95) scale(0.6)" fill="#FFFFFF" fill-opacity="0.85">
        <path d="M5 21h30v2H5zM12 19h16v1H12zM20 5l4 6 5-3-1 8H12l-1-8 5 3z"/>
        <circle cx="20" cy="3.5" r="1.5"/>
        <circle cx="11" cy="7" r="1"/>
        <circle cx="29" cy="7" r="1"/>
      </g>
    `;
  } else if (designType === 'vortex_graphic') {
    // Brutalist aesthetic circular typography/vortex print
    graphicOverlay = `
      <g transform="translate(125, 95) scale(0.8)">
        <!-- Outer dashed gear/ring -->
        <circle cx="31" cy="31" r="28" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-dasharray="3,3" stroke-opacity="0.6"/>
        <!-- Inner ring -->
        <circle cx="31" cy="31" r="20" fill="none" stroke="#FFFFFF" stroke-width="1" stroke-opacity="0.3"/>
        <!-- Core branding mark -->
        <path d="M26 23 L31 38 L36 23" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.9"/>
        <path d="M22 28 L31 16 L40 28" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.9"/>
      </g>
    `;
  } else if (designType === 'performance_mesh') {
    // Sleek multi-striped kinetic activewear look
    graphicOverlay = `
      <g transform="translate(110, 85) scale(0.8)">
        <path d="M10 15 L70 15" stroke="#FFFFFF" stroke-width="3" stroke-opacity="0.9" stroke-linecap="round"/>
        <path d="M15 25 L65 25" stroke="#0E45EB" stroke-width="2" stroke-opacity="0.8" stroke-linecap="round"/>
        <path d="M25 35 L55 35" stroke="#FFFFFF" stroke-width="1.5" stroke-opacity="0.5" stroke-linecap="round"/>
        <!-- Ventilation dots pattern simulated on the sides -->
        <circle cx="5" cy="50" r="1.5" fill="#FFFFFF" fill-opacity="0.3"/>
        <circle cx="15" cy="55" r="1.5" fill="#FFFFFF" fill-opacity="0.3"/>
        <circle cx="25" cy="60" r="1.5" fill="#FFFFFF" fill-opacity="0.3"/>
        <circle cx="55" cy="60" r="1.5" fill="#FFFFFF" fill-opacity="0.3"/>
        <circle cx="65" cy="55" r="1.5" fill="#FFFFFF" fill-opacity="0.3"/>
        <circle cx="75" cy="50" r="1.5" fill="#FFFFFF" fill-opacity="0.3"/>
      </g>
    `;
  } else if (designType === 'pocket_lock') {
    // Smart casual pocket with lock stitching
    graphicOverlay = `
      <g transform="translate(162, 92) scale(0.85)">
        <!-- Pocket pouch background -->
        <path d="M0 0 H36 V30 C36 36 30 42 18 42 C6 42 0 36 0 30 Z" fill="${colorHex}" filter="brightness(0.92)" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
        <!-- Lock stitches top line -->
        <path d="M2 3 H34" stroke="rgba(255,255,255,0.3)" stroke-width="1" stroke-dasharray="2,2"/>
        <!-- Pocket rim shadow crease -->
        <line x1="0" y1="0" x2="36" y2="0" stroke="rgba(0,0,0,0.15)" stroke-width="1.5"/>
        <!-- Brand tab logo -->
        <rect x="32" y="10" width="6" height="12" rx="1.5" fill="#0E45EB"/>
      </g>
    `;
  } else if (designType === 'heritage_seal') {
    // Distressed vintage vortex seal
    graphicOverlay = `
      <g transform="translate(120, 90) scale(0.9)" opacity="0.8">
        <circle cx="33" cy="33" r="25" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-opacity="0.75"/>
        <circle cx="33" cy="33" r="21" fill="none" stroke="#FFFFFF" stroke-width="0.75" stroke-dasharray="4,2" stroke-opacity="0.6"/>
        <path d="M23 33 A10 10 0 0 1 43 33" fill="none" stroke="#0E45EB" stroke-width="1.5"/>
        <text x="33" y="44" font-family="var(--font-display)" font-size="6" font-weight="bold" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">HERITAGE</text>
        <path d="M25 28 L28 25 L38 35 L41 32" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round"/>
      </g>
    `;
  } else if (designType === 'luxe_silk') {
    // Minimalist golden line of silken thread
    graphicOverlay = `
      <g transform="translate(135, 100) scale(0.8)">
        <path d="M0 10 Q18 -5 36 10 T72 10" fill="none" stroke="#D97706" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.85"/>
        <circle cx="36" cy="18" r="2.5" fill="#D97706" fill-opacity="0.9"/>
      </g>
    `;
  } else if (designType === 'reality_graphic') {
    // Elegant "REALITY" topographical layout
    graphicOverlay = `
      <g transform="translate(90, 100) scale(0.65)">
        <!-- Box Outline -->
        <rect x="0" y="0" width="180" height="110" fill="${isLight ? '#FFFFFF' : '#111111'}" fill-opacity="0.4" stroke="${textColor}" stroke-width="1" rx="4"/>
        
        <!-- Topographical Wave Curves -->
        <path d="M 10,20 Q 45,5 90,20 T 170,20" fill="none" stroke="${textColor}" stroke-dasharray="2,3" stroke-width="0.75" opacity="0.3"/>
        <path d="M 10,40 Q 45,25 90,40 T 170,40" fill="none" stroke="${textColor}" stroke-width="0.75" opacity="0.4"/>
        <path d="M 10,60 Q 45,75 90,60 T 170,60" fill="none" stroke="${textColor}" stroke-width="0.75" opacity="0.4"/>
        <path d="M 10,80 Q 45,65 90,80 T 170,80" fill="none" stroke="${textColor}" stroke-dasharray="2,2" stroke-width="0.75" opacity="0.3"/>
        
        <!-- Main Text REALITY -->
        <text x="90" y="58" font-family="var(--font-display)" font-size="22" font-weight="900" font-style="italic" fill="${textColor}" text-anchor="middle" letter-spacing="1">REALITY</text>
        
        <!-- Small Footer Text -->
        <text x="12" y="94" font-family="var(--font-sans)" font-size="4" font-weight="medium" fill="${textColor}" opacity="0.6">not known; not within the range of</text>
        <text x="12" y="100" font-family="var(--font-sans)" font-size="4" font-weight="medium" fill="${textColor}" opacity="0.6">one's knowledge, experience, or understanding</text>
        
        <!-- 5 Globe/Dot Icons -->
        <g transform="translate(125, 93)" fill="none" stroke="${textColor}" stroke-width="0.75" opacity="0.7">
          <circle cx="5" cy="4" r="3"/> <line x1="5" y1="1" x2="5" y2="7"/> <line x1="2" y1="4" x2="8" y2="4"/>
          <circle cx="14" cy="4" r="3"/> <line x1="14" y1="1" x2="14" y2="7"/> <line x1="11" y1="4" x2="17" y2="4"/>
          <circle cx="23" cy="4" r="3"/> <line x1="23" y1="1" x2="23" y2="7"/> <line x1="20" y1="4" x2="26" y2="4"/>
          <circle cx="32" cy="4" r="3"/> <line x1="32" y1="1" x2="32" y2="7"/> <line x1="29" y1="4" x2="35" y2="4"/>
          <circle cx="41" cy="4" r="3"/> <line x1="41" y1="1" x2="41" y2="7"/> <line x1="38" y1="4" x2="44" y2="4"/>
        </g>
      </g>
    `;
  } else if (designType === 'hope_never_quits') {
    // "HOPE NEVER QUITS" Warped fluid lettering
    graphicOverlay = `
      <g transform="translate(100, 95) scale(0.66)">
        <rect x="0" y="0" width="150" height="150" fill="${isLight ? '#FFFFFF' : '#000000'}" fill-opacity="0.15" stroke="${textColor}" stroke-width="1.5" rx="10"/>
        <g fill="${textColor}">
          <text x="75" y="48" font-family="var(--font-display)" font-size="44" font-weight="900" text-anchor="middle" letter-spacing="-2" transform="skewX(-4)">HOPE</text>
          <text x="75" y="86" font-family="var(--font-display)" font-size="32" font-weight="900" text-anchor="middle" transform="rotate(-6 75 76)">&amp;</text>
          <text x="75" y="118" font-family="var(--font-display)" font-size="30" font-weight="900" text-anchor="middle" letter-spacing="-1">NEVER</text>
          <text x="75" y="140" font-family="var(--font-display)" font-size="24" font-weight="900" text-anchor="middle" letter-spacing="3" opacity="0.9">QUITS</text>
        </g>
      </g>
    `;
  } else if (designType === 'great_things') {
    // "GREAT THINGS TAKE TIME" bold blocks with line slash
    graphicOverlay = `
      <g transform="translate(102, 90) scale(0.63)">
        <rect x="0" y="0" width="150" height="150" fill="${isLight ? '#1A1A1A' : '#FFFFFF'}" rx="8"/>
        <g fill="${isLight ? '#FFFFFF' : '#1A1A1A'}">
          <text x="12" y="42" font-family="var(--font-display)" font-size="38" font-weight="900" letter-spacing="-1">GREAT</text>
          <text x="12" y="78" font-family="var(--font-display)" font-size="34" font-weight="900" letter-spacing="-1">THINGS</text>
          <text x="12" y="112" font-family="var(--font-display)" font-size="36" font-weight="900" letter-spacing="-1">TAKE</text>
          <text x="12" y="142" font-family="var(--font-display)" font-size="34" font-weight="900" letter-spacing="2">TIME</text>
        </g>
        <path d="M -10,120 L 160,30" stroke="${isLight ? '#1A1A1A' : '#FFFFFF'}" stroke-width="4"/>
      </g>
    `;
  } else if (designType === 'think_outside') {
    // "THINK OUTSIDE THE BOX" 3D Isometric cube of letters
    graphicOverlay = `
      <g transform="translate(110, 100) scale(0.65)">
        <g transform="translate(40, 20) skewX(-30) rotate(-15) scale(0.9, 0.5)">
          <text x="0" y="0" font-family="var(--font-display)" font-size="24" font-weight="900" fill="${textColor}" text-anchor="middle">THINK</text>
        </g>
        <g transform="translate(18, 55) skewY(30) scale(0.5, 0.9)">
          <text x="0" y="-8" font-family="var(--font-display)" font-size="18" font-weight="900" fill="${textColor}" text-anchor="middle">OUT</text>
          <text x="0" y="10" font-family="var(--font-display)" font-size="18" font-weight="900" fill="${textColor}" text-anchor="middle">SIDE</text>
        </g>
        <g transform="translate(62, 55) skewY(-30) scale(0.5, 0.9)">
          <text x="0" y="-8" font-family="var(--font-display)" font-size="18" font-weight="900" fill="${textColor}" text-anchor="middle">THE</text>
          <text x="0" y="10" font-family="var(--font-display)" font-size="18" font-weight="900" fill="${textColor}" text-anchor="middle">BOX</text>
        </g>
        <path d="M 40,0 L 80,20 L 40,40 L 0,20 Z" fill="none" stroke="${textColor}" stroke-width="1" opacity="0.3"/>
        <path d="M 0,20 L 0,70 L 40,90 L 40,40 Z" fill="none" stroke="${textColor}" stroke-width="1" opacity="0.3"/>
        <path d="M 80,20 L 80,70 L 40,90 L 40,40 Z" fill="none" stroke="${textColor}" stroke-width="1" opacity="0.3"/>
      </g>
    `;
  } else if (designType === 'starry_sky') {
    // "STARRY SKY" Van Gogh waves + prompt subtext
    graphicOverlay = `
      <g transform="translate(95, 95) scale(0.65)">
        <rect x="0" y="0" width="170" height="120" fill="${isLight ? '#FFFFFF' : '#111111'}" fill-opacity="0.6" stroke="${textColor}" stroke-width="1"/>
        <g stroke="${accentColor}" stroke-width="1" fill="none" opacity="0.4">
          <path d="M 10,60 C 30,30 60,80 90,60 S 140,40 160,70"/>
          <path d="M 10,75 C 35,45 65,95 95,75 S 145,55 160,85"/>
          <circle cx="35" cy="35" r="8" stroke-dasharray="2,2"/>
          <circle cx="125" cy="45" r="10" stroke-dasharray="3,1"/>
        </g>
        <text x="85" y="45" font-family="var(--font-display)" font-size="18" font-weight="900" font-style="italic" fill="${textColor}" text-anchor="middle" letter-spacing="1">STARRY SKY</text>
        <text x="85" y="102" font-family="var(--font-sans)" font-size="5" font-weight="medium" fill="${textColor}" text-anchor="middle" opacity="0.8">LIFE MAY ALWAYS HAVE REGRET BUT</text>
        <text x="85" y="110" font-family="var(--font-sans)" font-size="5" font-weight="medium" fill="${textColor}" text-anchor="middle" opacity="0.8">FUTURE IS STILL GOOD</text>
      </g>
    `;
  } else if (designType === 'the_more') {
    // "THE MORE YOU LEARN" city skyline golden sunset
    graphicOverlay = `
      <g transform="translate(95, 95) scale(0.65)">
        <rect x="0" y="0" width="170" height="120" fill="${isLight ? '#F4F4F6' : '#111111'}" stroke="${textColor}" stroke-width="1"/>
        <g opacity="0.8">
          <rect x="5" y="5" width="160" height="110" fill="url(#sunset-grad)"/>
          <path d="M 10,115 L 10,70 L 25,70 L 25,95 L 35,95 L 35,60 L 55,60 L 55,115 Z" fill="${isLight ? '#1A1A1A' : '#000000'}"/>
          <path d="M 60,115 L 60,80 L 80,80 L 80,50 L 95,50 L 95,115 Z" fill="${isLight ? '#333333' : '#111111'}"/>
          <path d="M 100,115 L 100,65 L 120,65 L 120,85 L 135,85 L 135,115 Z" fill="${isLight ? '#1A1A1A' : '#000000'}"/>
        </g>
        <g fill="${textColor}">
          <text x="85" y="32" font-family="var(--font-display)" font-size="14" font-weight="900" text-anchor="middle" letter-spacing="1">THE MORE</text>
          <text x="85" y="50" font-family="var(--font-display)" font-size="12" font-weight="900" text-anchor="middle" letter-spacing="1">YOU LEARN</text>
          <text x="85" y="90" font-family="var(--font-display)" font-size="14" font-weight="900" text-anchor="middle" letter-spacing="1">THE MORE</text>
          <text x="85" y="105" font-family="var(--font-display)" font-size="12" font-weight="900" text-anchor="middle" letter-spacing="1">YOU CAN</text>
        </g>
        <defs>
          <linearGradient id="sunset-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E11D48" stop-opacity="0.3"/>
            <stop offset="60%" stop-color="#EA580C" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#F59E0B" stop-opacity="0.8"/>
          </linearGradient>
        </defs>
      </g>
    `;
  } else if (designType && (designType.startsWith('data:') || designType.startsWith('http') || designType.includes('/') || designType.length > 50)) {
    // Custom pasted/uploaded image overlay with support for Lab positioning
    graphicOverlay = `
      <g transform="translate(${xOffset}, ${yOffset}) scale(${scale}) rotate(${rotation})" opacity="${opacity}">
        <image href="${designType}" x="-50" y="-50" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>
      </g>
    `;
  }

  // Realistic flat-lay T-shirt SVG structure
  return `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320" width="${width}" height="${height}" class="${interactive ? 'zoom-image' : ''} ${showShadow ? 'tshirt-shadow' : ''}">
      <defs>
        <!-- Soft ambient drop shadow -->
        <filter id="soft-shadow" x="-10%" y="-10%" width="120%" height="130%">
          <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#000000" flood-opacity="0.55"/>
          <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000000" flood-opacity="0.35"/>
        </filter>

        <!-- Fabric dynamic lighting gradients -->
        <linearGradient id="body-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.12"/>
          <stop offset="35%" stop-color="#FFFFFF" stop-opacity="0.02"/>
          <stop offset="70%" stop-color="#000000" stop-opacity="0.15"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0.45"/>
        </linearGradient>

        <linearGradient id="crease-lighting" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.15"/>
          <stop offset="50%" stop-color="#000000" stop-opacity="0.2"/>
          <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0.05"/>
        </linearGradient>

        <!-- Dynamic collar shadow -->
        <radialGradient id="collar-depth" cx="50%" cy="30%" r="50%">
          <stop offset="0%" stop-color="#000000" stop-opacity="0.5"/>
          <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
        </radialGradient>

        <!-- Clip-path matching the exact T-shirt body outline -->
        <clipPath id="tshirt-body-clip">
          <path d="M 150,45 C 130,45 106,50 82,62 L 40,84 C 34,87 31,94 34,101 L 64,151 C 68,157 76,159 82,154 L 104,134 C 105,133 106,134 106,135 L 106,275 C 106,283 113,290 121,290 L 179,290 C 187,290 194,283 194,275 L 194,135 C 194,134 195,133 196,134 L 218,154 C 224,159 232,157 236,151 L 266,101 C 269,94 266,87 260,84 L 218,62 C 194,50 170,45 150,45 Z" />
        </clipPath>

        <!-- Premium organic cotton weave texture pattern -->
        <pattern id="premium-cotton-weave" width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="none"/>
          <path d="M0,4 L8,4 M4,0 L4,8" stroke="rgba(255,255,255,0.04)" stroke-width="0.8"/>
          <path d="M0,0 L8,8" stroke="rgba(0,0,0,0.06)" stroke-width="0.4" stroke-dasharray="1,1"/>
        </pattern>
      </defs>

      <!-- Main T-Shirt Body Group -->
      <g ${showShadow ? 'filter="url(#soft-shadow)"' : ''}>
        <!-- Base Colored Fabric -->
        <path d="M 150,45 C 130,45 106,50 82,62 L 40,84 C 34,87 31,94 34,101 L 64,151 C 68,157 76,159 82,154 L 104,134 C 105,133 106,134 106,135 L 106,275 C 106,283 113,290 121,290 L 179,290 C 187,290 194,283 194,275 L 194,135 C 194,134 195,133 196,134 L 218,154 C 224,159 232,157 236,151 L 266,101 C 269,94 266,87 260,84 L 218,62 C 194,50 170,45 150,45 Z" 
              fill="${colorHex}" />

        ${allOverPrint && (designType.startsWith('data:') || designType.startsWith('http') || designType.includes('/') || designType.length > 50) ? `
        <!-- Custom All-Over Print image filled inside the body path! -->
        <g clip-path="url(#tshirt-body-clip)">
          <image href="${designType}" x="15" y="25" width="270" height="280" preserveAspectRatio="xMidYMid slice" opacity="0.95" />
        </g>
        ` : ''}

        <!-- Premium Cotton Weave Texture Overlay -->
        <path d="M 150,45 C 130,45 106,50 82,62 L 40,84 C 34,87 31,94 34,101 L 64,151 C 68,157 76,159 82,154 L 104,134 C 105,133 106,134 106,135 L 106,275 C 106,283 113,290 121,290 L 179,290 C 187,290 194,283 194,275 L 194,135 C 194,134 195,133 196,134 L 218,154 C 224,159 232,157 236,151 L 266,101 C 269,94 266,87 260,84 L 218,62 C 194,50 170,45 150,45 Z" 
              fill="url(#premium-cotton-weave)" />

        <!-- 3D Fabric Lighting Overlay (with blend mode simulated by opacity) -->
        <path d="M 150,45 C 130,45 106,50 82,62 L 40,84 C 34,87 31,94 34,101 L 64,151 C 68,157 76,159 82,154 L 104,134 C 105,133 106,134 106,135 L 106,275 C 106,283 113,290 121,290 L 179,290 C 187,290 194,283 194,275 L 194,135 C 194,134 195,133 196,134 L 218,154 C 224,159 232,157 236,151 L 266,101 C 269,94 266,87 260,84 L 218,62 C 194,50 170,45 150,45 Z" 
              fill="url(#body-gradient)" opacity="0.85" />

        <!-- Dynamic Folds & Creases (Natural drape simulation) -->
        <!-- Underarm left fold -->
        <path d="M 106,145 Q 120,155 135,150" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M 106,145 Q 120,155 135,150" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-linecap="round" transform="translate(0, 1)"/>

        <!-- Underarm right fold -->
        <path d="M 194,145 Q 180,155 165,150" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M 194,145 Q 180,155 165,150" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-linecap="round" transform="translate(0, 1)"/>

        <!-- Bottom hem creases -->
        <path d="M 115,280 Q 130,274 150,280 T 185,280" fill="none" stroke="rgba(0,0,0,0.18)" stroke-width="2" stroke-linecap="round"/>
        <path d="M 115,282 Q 130,276 150,282 T 185,282" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-linecap="round"/>

        <!-- Chest highlight curve -->
        <path d="M 90,110 Q 150,130 210,110" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="6" stroke-linecap="round" filter="blur(2px)"/>

        <!-- Hem Stitches (Sleeve & Bottom) -->
        <!-- Left Sleeve stitch -->
        <path d="M 49,97 L 74,139" stroke="rgba(0,0,0,0.2)" stroke-width="1" stroke-dasharray="1.5,1.5"/>
        <path d="M 48,98 L 73,140" stroke="rgba(255,255,255,0.15)" stroke-width="0.5" stroke-dasharray="1.5,1.5"/>
        <!-- Right Sleeve stitch -->
        <path d="M 251,97 L 226,139" stroke="rgba(0,0,0,0.2)" stroke-width="1" stroke-dasharray="1.5,1.5"/>
        <path d="M 252,98 L 227,140" stroke="rgba(255,255,255,0.15)" stroke-width="0.5" stroke-dasharray="1.5,1.5"/>
        <!-- Bottom Hem stitch -->
        <path d="M 112,284 L 188,284" stroke="rgba(0,0,0,0.2)" stroke-width="1.2" stroke-dasharray="2,2"/>
        <path d="M 112,285 L 188,285" stroke="rgba(255,255,255,0.1)" stroke-width="0.6" stroke-dasharray="2,2"/>

        <!-- Rib-Knit Collar Construction -->
        <!-- Collar base shadow -->
        <path d="M 116,53 C 116,53 133,72 150,72 C 167,72 184,53 184,53 C 184,53 172,44 150,44 C 128,44 116,53 116,53 Z" 
              fill="rgba(0,0,0,0.2)" />
        
        <!-- Collar rib-band -->
        <path d="M 117,53 C 117,53 134,70 150,70 C 166,70 183,53 183,53 C 183,53 171,46 150,46 C 129,46 117,53 117,53 Z" 
              fill="${colorHex}" filter="brightness(0.9)" />
        <path d="M 117,53 C 117,53 134,70 150,70 C 166,70 183,53 183,53 C 183,53 171,46 150,46 C 129,46 117,53 117,53 Z" 
              fill="url(#crease-lighting)" opacity="0.3" />

        <!-- Double collar stitch line -->
        <path d="M 115,55 C 115,55 133,73 150,73 C 167,73 185,55 185,55" fill="none" stroke="rgba(0,0,0,0.15)" stroke-width="1" stroke-dasharray="1,1"/>
        
        <!-- Brand Inner Collar Printed Label -->
        <ellipse cx="150" cy="57" rx="14" ry="4" fill="rgba(0,0,0,0.08)" />
        <text x="150" y="58" font-family="var(--font-display)" font-size="2.5" font-weight="bold" fill="rgba(255,255,255,0.4)" text-anchor="middle" letter-spacing="0.5">AURA • M</text>
      </g>

      <!-- Chest Graphic Print Overlay -->
      ${allOverPrint ? '' : graphicOverlay}

      <!-- Custom Text Overlay -->
      ${customText ? `
      <text x="150" y="${textYOffset}" font-family="${fontFamily}" font-size="${textSize}" font-weight="900" fill="${customTextCol || textColor}" text-anchor="middle" letter-spacing="1">
        ${customText}
      </text>
      ` : ''}
    </svg>
  `;
}
