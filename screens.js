/* ==========================================================================
   Device screens for the App and UI/UX rooms.
   Each one is a small looping scene (motion in styles.css, "DEVICE SCREENS").
   To use a real screenshot instead, give the project `img: 'images/x.png'`.
   ========================================================================== */
(() => {
  'use strict';
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const INK = '#1a1818';
  const phone = (bg, inner) =>
    `<svg class="scr" viewBox="0 0 300 670" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="670" fill="${bg}"/>${inner}</svg>`;
  const desk = (bg, inner) =>
    `<svg class="scr" viewBox="0 0 560 334" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="560" height="334" fill="${bg}"/>${inner}</svg>`;
  const tick = (x, y, r, bg, fg) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${bg}"/><path d="M${x - r * 0.42} ${y + r * 0.04} l${r * 0.3} ${r * 0.32} l${r * 0.56} -${r * 0.64}" fill="none" stroke="${fg}" stroke-width="${r * 0.22}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const text = (x, y, size, fill, str, extra = '') =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${fill}" ${extra}>${str}</text>`;

  Object.assign(window.PORTFOLIO.art, {
    /* Documents become chunks, the matching ones light up, the answer names its source */
    'screen-rag': desk('#d8efe9', `
      ${text(24, 42, 22, '#0f3d42', 'Ask the documents', 'letter-spacing="-.6"')}
      ${range(3, (i) => `<g class="s-node" style="--i:${i}"><rect x="${24 + i * 12}" y="${66 + i * 12}" width="116" height="150" rx="10" fill="${['#8cc4bb', '#b5dcd4', '#fff'][i]}"/></g>`)}
      <g fill="#b7cdc8">${range(6, (i) => `<rect x="62" y="${110 + i * 18}" width="${[84, 66, 80, 54, 76, 60][i]}" height="7" rx="3.500"/>`)}</g>
      ${text(24, 262, 13, '#0f3d42', 'Documents')}
      <path class="s-flow" d="M172 154 H206" fill="none" stroke="#1d5c63" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/>
      ${range(20, (i) => `<rect x="${216 + (i % 4) * 27}" y="${80 + Math.floor(i / 4) * 30}" width="22" height="24" rx="6" fill="#7fb9b0"/>`)}
      ${[6, 9, 15].map((i, k) => `<rect class="s-step" style="--i:${k}" x="${216 + (i % 4) * 27}" y="${80 + Math.floor(i / 4) * 30}" width="22" height="24" rx="6" fill="#ffc02e"/>`).join('')}
      ${text(216, 262, 13, '#0f3d42', 'Closest chunks')}
      <path class="s-flow" d="M330 154 H362" fill="none" stroke="#1d5c63" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/>
      <rect x="372" y="66" width="164" height="44" rx="16" fill="#0f3d42"/><rect x="388" y="84" width="120" height="8" rx="4" fill="#a9d6cf"/>
      <g class="s-pop" style="--i:3"><rect x="372" y="122" width="164" height="114" rx="16" fill="#fff"/><rect x="388" y="140" width="130" height="8" rx="4" fill="#1a1818"/><rect x="388" y="157" width="112" height="8" rx="4" fill="#1a1818"/><rect x="388" y="174" width="70" height="8" rx="4" fill="#1a1818"/><rect x="388" y="198" width="108" height="26" rx="13" fill="#ffe09a"/>${text(442, 215, 12, '#5c4200', 'Source: page 5', 'text-anchor="middle"')}</g>
      ${text(372, 262, 13, '#0f3d42', 'Answer, with its source')}
      <rect x="24" y="284" width="512" height="32" rx="16" fill="#1d5c63"/>${text(280, 305, 13, '#fff', 'Not in the documents? Then it says so.', 'text-anchor="middle"')}`),

    /* One event on the globe reaches other countries and resources */
    'screen-indra': desk('#14203a', `
      <circle cx="176" cy="172" r="138" fill="#22386a"/>
      <g fill="none" stroke="#3f5c9c" stroke-width="1.500"><ellipse cx="176" cy="172" rx="52" ry="138"/><ellipse cx="176" cy="172" rx="104" ry="138"/><path d="M38 172 H314 M56 104 H296 M56 240 H296"/></g>
      <g fill="#5f86c9"><path d="M84 92 l42 -22 30 14 -8 28 -34 10 -10 30 -24 -18z"/><path d="M178 78 l62 -12 38 40 -20 30 -30 -4 -12 30 -20 -24 -26 -14z"/><path d="M150 148 l38 6 14 36 -20 50 -22 -30 -18 -36z"/><path d="M252 206 l28 -8 8 22 -22 18z"/></g>
      <path class="s-flow" d="M206 122 Q236 128 228 160 M206 122 Q170 96 118 108 M228 160 Q262 172 268 216" fill="none" stroke="#ffc94d" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="1 9"/>
      <circle class="s-ping" cx="206" cy="122" r="28" fill="#ff5a36"/><circle cx="206" cy="122" r="10" fill="#ff5a36"/>
      ${[[228, 160], [118, 108], [268, 216]].map(([x, y], i) => `<circle class="s-node" style="--i:${i}" cx="${x}" cy="${y}" r="8" fill="#ffc94d"/>`).join('')}
      ${text(340, 50, 25, '#fff', 'INDRA', 'letter-spacing="-.8"')}<text x="340" y="70" font-size="13" fill="#a9bde6">What could this event do?</text>
      <path d="M362 110 V286" stroke="#3f5c9c" stroke-width="3"/>
      ${[['Fighting abroad', '#ff5a36'], ['Shipping slows', '#ff9a4d'], ['Less LPG arrives', '#ffc94d'], ['India feels it', '#8fd8c6']].map(([t, c], i) => `<g class="s-pop" style="--i:${i}"><rect x="340" y="${88 + i * 56}" width="196" height="44" rx="14" fill="#22386a"/><circle cx="362" cy="${110 + i * 56}" r="8" fill="${c}"/>${text(382, 115 + i * 56, 15, '#fff', t)}</g>`).join('')}`),

    /* The photo, the layers it passes through, and what comes out */
    'screen-sand': desk('#f3dfb8', `
      <rect x="22" y="24" width="222" height="250" rx="16" fill="#d9ab69"/>
      ${range(30, (i) => { const x = 46 + (i % 5) * 43 + ((i * 7) % 9), y = 46 + Math.floor(i / 5) * 41 + ((i * 5) % 9), r = 11 + ((i * 7) % 7); return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.78}" transform="rotate(${(i * 41) % 180} ${x} ${y})" fill="${['#a4702c', '#f6e3bd', '#8a5a2a', '#c58d49', '#e8c88f'][(i * 3) % 5]}"/>`; })}
      ${[[6, 0], [13, 1], [22, 2]].map(([i, k]) => { const x = 46 + (i % 5) * 43 + ((i * 7) % 9), y = 46 + Math.floor(i / 5) * 41 + ((i * 5) % 9); return `<rect class="s-step" style="--i:${k}" x="${x - 21}" y="${y - 20}" width="42" height="40" rx="5" fill="none" stroke="#0e6f63" stroke-width="4"/>`; }).join('')}
      ${text(22, 304, 14, '#4a3110', 'Photo of the sand')}
      ${range(4, (i) => `<g class="s-node" style="--i:${i}"><path d="M${264 + i * 25} ${100 + i * 12} l20 -14 v${120 - i * 24} l-20 14z" fill="${['#0e6f63', '#2b9484', '#5cb8a8', '#9cd9cc'][i]}"/></g>`)}
      ${text(264, 304, 14, '#4a3110', 'CNN layers')}
      <rect x="378" y="24" width="160" height="250" rx="16" fill="#fff"/>
      ${['Size', 'Mass', 'Moisture', 'Density', 'Quality'].map((t, i) => `${text(396, 56 + i * 46, 14, INK, t)}<rect x="396" y="${64 + i * 46}" width="124" height="9" rx="4.500" fill="#eadfca"/><rect class="s-growx" x="396" y="${64 + i * 46}" width="${[84, 62, 40, 96, 108][i]}" height="9" rx="4.500" fill="${['#a4702c', '#c58d49', '#3b8fc4', '#5a4a8a', '#0e6f63'][i]}"/>`).join('')}
      ${text(378, 304, 14, '#4a3110', 'Reading per grain')}`),

    /* Portals on the left feed one list on the right */
    'screen-tender': desk('#e4dcf8', `
      ${text(24, 44, 23, '#2b2050', 'Tender Fetcher', 'letter-spacing="-.7"')}
      ${[['GeM', '#f2672a'], ['CPPP', '#2f8f6b'], ['States', '#5a4a8a']].map(([t, c], i) => `<g class="s-node" style="--i:${i}"><rect x="24" y="${74 + i * 78}" width="104" height="58" rx="16" fill="${c}"/>${text(76, 109 + i * 78, 17, '#fff', t, 'text-anchor="middle"')}</g><path class="s-flow" d="M136 ${103 + i * 78} C166 ${103 + i * 78} 160 181 192 181" fill="none" stroke="#5a4a8a" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 10"/>`).join('')}
      <rect x="200" y="24" width="336" height="286" rx="18" fill="#fff"/>
      <text font-size="12" font-weight="600" fill="#6d6488"><tspan x="220" y="50">Tender</tspan><tspan x="374" y="50">Type</tspan><tspan x="520" y="50" text-anchor="end">Closes in</tspan></text>
      ${[['Road repair', 'Civil', '3 days', '#ffb9a3'], ['Hospital beds', 'Medical', '9 days', '#ffe09a'], ['Office laptops', 'IT', '12 days', '#ffe09a'], ['Bridge painting', 'Civil', '21 days', '#bfe6d3']].map(([a, b, d, c], i) => `<g class="s-pop" style="--i:${i}"><path d="M216 ${62 + i * 60} H520" stroke="#e9e3f6" stroke-width="2"/>${text(220, 98 + i * 60, 15, INK, a)}<text x="374" y="${98 + i * 60}" font-size="14" fill="#4b4466">${b}</text><rect x="446" y="${79 + i * 60}" width="76" height="28" rx="14" fill="${c}"/>${text(484, 98 + i * 60, 13, INK, d, 'text-anchor="middle"')}</g>`).join('')}`),

    /* A pothole report goes from the map to fixed */
    'screen-civic': phone('#8fd3a8', `
      <g fill="#7cc496"><rect x="-10" y="40" width="96" height="120" rx="10"/><rect x="226" y="176" width="90" height="116" rx="10"/><rect x="112" y="300" width="88" height="80" rx="10"/></g>
      <path d="M-10 392 Q70 346 140 396 T310 380 V470 H-10z" fill="#6fb7e0"/>
      <g fill="none" stroke="#f6fbf3" stroke-width="20"><path d="M-10 190 L310 130"/><path d="M98 -10 L104 460"/><path d="M-10 296 L310 316"/><path d="M212 -10 L204 460"/></g>
      <path class="s-flow" d="M52 300 L103 303 L102 169 L209 149" fill="none" stroke="#12452f" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/>
      <circle class="s-ping" cx="209" cy="149" r="34" fill="#f2502a"/>
      <path d="M209 151 c-36 -40 -27 -76 0 -76 s36 36 0 76z" fill="#f2502a"/><circle cx="209" cy="103" r="10" fill="#fff"/>
      <circle cx="50" cy="300" r="15" fill="#fff"/><circle cx="50" cy="300" r="9" fill="#2459d6"/>
      ${text(22, 66, 29, '#12452f', 'CivicSync', 'letter-spacing="-1.2"')}
      <rect x="14" y="418" width="272" height="238" rx="26" fill="#fff"/>
      <rect x="32" y="438" width="60" height="60" rx="16" fill="#4b5058"/><path d="M36 478 l12 -7 l10 8 l14 -9 l16 9" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="7 5"/><ellipse cx="62" cy="463" rx="16" ry="8" fill="${INK}"/>
      ${text(106, 463, 20, INK, 'Pothole', 'letter-spacing="-.5"')}<text x="106" y="485" font-size="14" fill="#5b625c">Near the bus stand</text>
      <path d="M46 528 V622" stroke="#d9e6dc" stroke-width="4"/><path class="s-growy" d="M46 528 V622" stroke="#1f8f5a" stroke-width="4"/>
      ${['Reported', 'Team on the way', 'Fixed'].map((t, i) => `<circle cx="46" cy="${528 + i * 47}" r="12" fill="#d9e6dc"/><g class="s-step" style="--i:${i}">${tick(46, 528 + i * 47, 12, '#1f8f5a', '#fff')}</g>${text(72, 533 + i * 47, 15, INK, t)}`).join('')}`),

    /* One sentence in, three jobs ticked off */
    'screen-echo': phone('#ff7a3d', `
      <circle cx="150" cy="262" r="190" fill="#ff8f57"/><circle cx="150" cy="262" r="132" fill="#ffa877"/>
      ${text(22, 66, 29, '#3b1230', 'EchoAgent', 'letter-spacing="-1.2"')}
      <rect x="22" y="88" width="256" height="78" rx="22" fill="#3b1230"/><path d="M60 160 l0 22 l24 -20z" fill="#3b1230"/>
      <text font-size="17" font-weight="600" fill="#fff"><tspan x="42" y="120">Book a cab for 6 and</tspan><tspan x="42" y="144">tell Mum I’ll be late</tspan></text>
      <g fill="#3b1230">${range(13, (i) => { const h = [26, 52, 84, 62, 118, 150, 96, 168, 122, 74, 108, 56, 30][i]; return `<rect class="s-wave" style="--i:${i}" x="${51 + i * 15.6}" y="${290 - h / 2}" width="9" height="${h}" rx="4.500"/>`; })}</g>
      ${[['Cab booked for 6:00', '#ffd84d'], ['Message sent to Mum', '#9be3c0'], ['Reminder set for 5:45', '#c9b6ff']].map(([t, c], i) => `<g class="s-pop" style="--i:${i}"><rect x="22" y="${412 + i * 78}" width="256" height="64" rx="20" fill="#fff"/>${tick(54, 444 + i * 78, 15, c, '#3b1230')}${text(80, 449 + i * 78, 16, '#3b1230', t)}</g>`).join('')}`),

    /* A dinner bill split four ways */
    'screen-vault': phone('#3d5bff', `
      <circle cx="262" cy="84" r="150" fill="#5a75ff"/>
      ${text(22, 66, 29, '#fff', 'PocketVault', 'letter-spacing="-1.2"')}
      <g class="s-deal" style="--i:0"><rect x="34" y="98" width="232" height="140" rx="20" fill="#ff9ecb"/></g>
      <g class="s-deal" style="--i:1"><rect x="28" y="118" width="244" height="146" rx="20" fill="#ffd84d"/></g>
      <g class="s-deal" style="--i:2"><rect x="22" y="140" width="256" height="152" rx="20" fill="#121a4a"/><rect x="42" y="162" width="38" height="28" rx="7" fill="#ffd84d"/><path d="M42 176 h38 M61 162 v28" stroke="#121a4a" stroke-width="2"/>
      <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M240 166 q10 10 0 20"/><path d="M248 160 q16 16 0 32"/></g>
      <text x="42" y="236" font-size="14" fill="#b9c3ff">Dinner for four</text>${text(42, 270, 32, '#fff', '₹1,200', 'letter-spacing="-1"')}</g>
      <path d="M22 336 a24 24 0 0 1 24 -24 H254 a24 24 0 0 1 24 24 V572 H22z" fill="#fff"/><path d="M22 571 ${range(16, () => 'l8 11 l8 -11 ')}z" fill="#fff"/>
      ${[['You', '#3d5bff'], ['Riya', '#ff6fae'], ['Kabir', '#19a974'], ['Dev', '#ff9a1f']].map(([n, c], i) => `<circle cx="56" cy="${350 + i * 52}" r="18" fill="${c}"/>${text(56, 356 + i * 52, 16, '#fff', n[0], 'text-anchor="middle"')}${text(86, 356 + i * 52, 16, INK, n)}<text x="222" y="${356 + i * 52}" font-size="16" font-weight="600" text-anchor="end" fill="#4c5170">₹300</text><circle cx="248" cy="${350 + i * 52}" r="11" fill="#e3e6f5"/><g class="s-step" style="--i:${i}">${tick(248, 350 + i * 52, 11, '#19a974', '#fff')}</g>`).join('')}
      <rect x="22" y="600" width="256" height="54" rx="27" fill="#ffd84d"/>${text(150, 633, 18, '#121a4a', 'Split and pay', 'text-anchor="middle"')}`),

    /* Focus ring filling up, week falling into place */
    'screen-pulse': phone('#ffb3d1', `
      ${text(22, 66, 29, '#5c1138', 'PulseTrack', 'letter-spacing="-1.2"')}
      <circle cx="150" cy="222" r="104" fill="none" stroke="#ff8fbb" stroke-width="28"/>
      <circle class="s-ring" cx="150" cy="222" r="104" fill="none" stroke="#e5195f" stroke-width="28" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="28" transform="rotate(-90 150 222)"/>
      ${text(150, 236, 50, '#5c1138', '25:00', 'text-anchor="middle" letter-spacing="-2"')}<text x="150" y="262" font-size="15" font-weight="600" text-anchor="middle" fill="#8a2a58">Deep work</text>
      <rect x="18" y="366" width="264" height="126" rx="26" fill="#5c1138"/>${text(38, 398, 17, '#fff', 'This week')}
      ${range(7, (i) => `<rect x="${38 + i * 33}" y="416" width="26" height="52" rx="13" fill="#7d2a55"/>${i < 6 ? `<rect class="s-growb" style="--i:${i}" x="${38 + i * 33}" y="${[430, 416, 440, 424, 416, 434][i]}" width="26" height="${[38, 52, 28, 44, 52, 34][i]}" rx="13" fill="${['#ffd84d', '#ff8a4c', '#ffd84d', '#ff8a4c', '#9be3c0', '#ffd84d'][i]}"/>` : ''}`)}
      ${[['Read 20 pages', '#ffd84d'], ['Walk after lunch', '#9be3c0']].map(([t, c], i) => `<rect x="18" y="${508 + i * 72}" width="264" height="60" rx="22" fill="#fff"/>${text(38, 544 + i * 72, 16, '#5c1138', t)}<rect x="214" y="${523 + i * 72}" width="52" height="30" rx="15" fill="${c}"/><circle class="s-knob" style="--i:${i}" cx="251" cy="${538 + i * 72}" r="11" fill="#5c1138"/>`).join('')}`),

    /* Agent flow: work travels along the wires */
    'screen-flow': desk('#e6ddff', `
      <g fill="#c4b4f5">${range(119, (i) => `<circle cx="${20 + (i % 17) * 32.500}" cy="${22 + Math.floor(i / 17) * 48}" r="1.800"/>`)}</g>
      <g fill="none" stroke="#5b3df5" stroke-width="4" stroke-linecap="round"><path class="s-flow" stroke-dasharray="1 11" d="M160 148 C206 148 176 84 222 84"/><path class="s-flow" stroke-dasharray="1 11" d="M160 148 C206 148 176 224 222 224"/><path class="s-flow" stroke-dasharray="1 11" d="M344 84 C392 84 366 150 410 150"/><path class="s-flow" stroke-dasharray="1 11" d="M344 224 C392 224 366 150 410 150"/></g>
      ${[[36, 114, '#ffd84d', 'Ask', 'New order'], [222, 50, '#ff7a3d', 'Look up', 'Stock list'], [222, 190, '#4cc38a', 'Write', 'Reply draft'], [410, 116, '#ff8fc0', 'Send', 'WhatsApp']].map(([x, y, c, a, b], i) => `<g class="s-node" style="--i:${i}"><rect x="${x}" y="${y}" width="124" height="68" rx="16" fill="${c}"/>${text(x + 16, y + 30, 19, INK, a, 'letter-spacing="-.5"')}<text x="${x + 16}" y="${y + 50}" font-size="12.500" font-weight="500" fill="${INK}">${b}</text><circle cx="${x + 104}" cy="${y + 22}" r="6" fill="#fff"/></g>`).join('')}
      <rect x="150" y="286" width="260" height="36" rx="18" fill="#24155c"/>${['#ffd84d', '#ff7a3d', '#4cc38a', '#ff8fc0'].map((c, i) => `<circle cx="${176 + i * 28}" cy="304" r="8" fill="${c}"/>`).join('')}<rect x="318" y="291" width="86" height="26" rx="13" fill="#fff"/>${text(361, 309, 13, '#24155c', 'Run flow', 'text-anchor="middle"')}
      <g class="s-hand"><path d="M330 262 l0 28 l8 -7 l7 14 l6 -3 l-7 -13 l11 -1z" fill="#24155c" stroke="#fff" stroke-width="1.500"/></g>`),

    /* The kit: every part moves in its own way */
    'screen-kit': desk('#0f8f7e', `
      <rect x="18" y="18" width="168" height="186" rx="22" fill="#ffd84d"/>${text(32, 138, 118, '#0a3f3a', 'Aa', 'letter-spacing="-7"')}<text x="38" y="182" font-size="15" font-weight="600" fill="#0a3f3a">Onest, 3 weights</text>
      <rect x="198" y="18" width="188" height="88" rx="22" fill="#fff"/><rect x="216" y="40" width="104" height="44" rx="22" fill="#f2502a"/>${text(268, 68, 16, '#fff', 'Button', 'text-anchor="middle"')}<circle cx="352" cy="62" r="22" fill="#ffe3da"/><path d="M352 53 v18 M343 62 h18" stroke="#f2502a" stroke-width="3.500" stroke-linecap="round"/>
      <rect x="198" y="116" width="188" height="88" rx="22" fill="#0a3f3a"/><rect x="218" y="140" width="76" height="40" rx="20" fill="#9be3c0"/><circle class="s-slide" cx="274" cy="160" r="15" fill="#0a3f3a"/><rect x="310" y="140" width="40" height="40" rx="12" fill="#ffd84d"/><path class="s-check" pathLength="1" d="M320 161 l8 8 l13 -16" fill="none" stroke="#0a3f3a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="398" y="18" width="144" height="186" rx="22" fill="#ff9ecb"/>${['#0a3f3a', '#0f8f7e', '#ffd84d', '#f2502a', '#fff', '#9be3c0'].map((c, i) => `<circle class="s-node" style="--i:${i}" cx="${438 + (i % 2) * 64}" cy="${54 + Math.floor(i / 2) * 57}" r="22" fill="${c}"/>`).join('')}
      <rect x="18" y="216" width="368" height="100" rx="22" fill="#f4fbf6"/><rect x="40" y="246" width="324" height="10" rx="5" fill="#cfe5da"/><rect class="s-growx" x="40" y="246" width="210" height="10" rx="5" fill="#f2502a"/><circle class="s-thumb" cx="250" cy="251" r="14" fill="#0a3f3a"/>
      ${['Small', 'Medium', 'Large'].map((t, i) => `<rect x="${40 + i * 92}" y="276" width="82" height="28" rx="14" fill="${i === 1 ? '#0a3f3a' : '#dcefe5'}"/>${text(81 + i * 92, 295, 13, i === 1 ? '#fff' : '#0a3f3a', t, 'text-anchor="middle"')}`).join('')}
      <rect x="398" y="216" width="144" height="100" rx="22" fill="#f2502a"/><circle cx="470" cy="266" r="28" fill="none" stroke="#ff9478" stroke-width="9"/><circle class="s-spin" cx="470" cy="266" r="28" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="28 72"/>`),

    /* A rough wireframe turns into the finished screen, piece by piece */
    'screen-sprint': desk('#ffd84d', `
      ${text(24, 58, 38, '#5b1a06', '48 hours', 'letter-spacing="-1.500"')}
      <g fill="none" stroke-width="11" stroke-linecap="round"><path d="M30 84 H180" stroke="#f0b921"/><path class="s-growx" d="M30 84 H180" stroke="#f2502a"/></g>
      ${[['#ff9ecb', 'Problem', -4], ['#9be3c0', 'Sketch', 3], ['#a9c1ff', 'Demo', -3]].map(([c, t, r], i) => `<g class="s-node" style="--i:${i}"><g transform="rotate(${r} 104 ${142 + i * 68})"><rect x="${28 + i * 12}" y="${112 + i * 68}" width="140" height="58" rx="4" fill="${c}"/>${text(44 + i * 12, 148 + i * 68, 19, '#2a1430', t)}<text x="${152 + i * 12}" y="${147 + i * 68}" font-size="15" font-weight="600" text-anchor="end" fill="#2a1430">${i + 1}</text></g></g>`).join('')}
      <rect x="226" y="24" width="312" height="288" rx="18" fill="#fff"/><path d="M226 54 H538" stroke="#e8dcc0" stroke-width="2"/><g fill="#e0d3b4"><circle cx="246" cy="39" r="5"/><circle cx="262" cy="39" r="5"/><circle cx="278" cy="39" r="5"/></g>
      <g fill="none" stroke="#b9ad93" stroke-width="2" stroke-dasharray="6 5"><rect x="244" y="70" width="276" height="96" rx="12"/><path d="M244 70 L520 166 M520 70 L244 166"/><rect x="244" y="180" width="84" height="76" rx="10"/><rect x="340" y="180" width="84" height="76" rx="10"/><rect x="436" y="180" width="84" height="76" rx="10"/><rect x="244" y="270" width="276" height="28" rx="14"/></g>
      <g class="s-build" style="--i:0"><rect x="243" y="69" width="278" height="98" rx="13" fill="#5b3df5"/><circle cx="476" cy="110" r="66" fill="#7a62ff" clip-path="inset(0)"/><rect x="243" y="167" width="278" height="12" fill="#fff"/>${text(264, 112, 24, '#fff', 'Ship the idea', 'letter-spacing="-.8"')}<rect x="264" y="126" width="78" height="26" rx="13" fill="#ffd84d"/>${text(303, 143, 12, '#2a1430', 'Try it', 'text-anchor="middle"')}</g>
      ${[['#ff7a3d', 'M286 200 l16 28 h-32z'], ['#19a974', 'M382 202 a14 14 0 1 0 .1 0z'], ['#ff6fae', 'M466 202 h24 v26 h-24z']].map(([c, d], i) => `<g class="s-build" style="--i:${i + 1}"><rect x="${243 + i * 96}" y="179" width="86" height="78" rx="11" fill="${c}"/><path d="${d}" fill="#fff"/><rect x="${264 + i * 96}" y="238" width="44" height="6" rx="3" fill="#fff"/></g>`).join('')}
      <g class="s-build" style="--i:4"><rect x="243" y="269" width="278" height="30" rx="15" fill="#2a1430"/>${text(382, 289, 14, '#fff', 'Start the demo', 'text-anchor="middle"')}</g>`)
  });
})();
