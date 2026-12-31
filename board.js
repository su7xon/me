/* ==========================================================================
   Pinboard, bento, tape, hero depth and footer wordmark
   Reads project copy from window.PORTFOLIO (script.js), so edit it there.
   ========================================================================== */
(function () {
  'use strict';

  const { rooms, openRoom } = window.PORTFOLIO;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ------------------------------------------------------------------------
     PIN ARTWORK. To use a real screenshot, give a pin `img: 'images/x.png'`.
     ------------------------------------------------------------------------ */
  const svg = (h, bg, inner) =>
    `<svg viewBox="0 0 300 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="${h}" fill="${bg}"/>${inner}</svg>`;
  const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');

  const ART = {
    rag: svg(360, '#1d5c63', `
      ${range(3, (i) => `<g class="a-fan" style="--i:${i}"><rect x="${34 + i * 16}" y="${34 + i * 14}" width="112" height="142" rx="8" fill="${['#a9d6cf', '#d4ece6', '#fbf8f3'][i]}"/></g>`)}
      ${range(5, (i) => `<rect x="80" y="${84 + i * 21}" width="${[82, 64, 78, 52, 70][i]}" height="${i === 2 ? 13 : 7}" rx="3.500" fill="${i === 2 ? '#ffc94d' : '#b9cbc7'}"/>`)}
      <path class="a-flow" d="M162 132 C222 132 226 164 226 206" fill="none" stroke="#ffc94d" stroke-width="3"/>
      <path d="M52 218 h200 a16 16 0 0 1 16 16 v36 a16 16 0 0 1 -16 16 H96 l-22 20 v-20 H52 a16 16 0 0 1 -16 -16 v-36 a16 16 0 0 1 16 -16z" fill="#fbf8f3"/><rect x="56" y="238" width="180" height="9" rx="4.500" fill="#1a1818"/><rect x="56" y="258" width="120" height="9" rx="4.500" fill="#ffc94d"/>
      <text x="24" y="340" font-size="21" font-weight="700" letter-spacing="-.5" fill="#fbf8f3">Straight from the source</text>`),
    sand: svg(330, '#e2bd83', `
      ${range(42, (i) => { const x = 22 + (i % 7) * 43 + ((i * 17) % 13), y = 24 + Math.floor(i / 7) * 42 + ((i * 11) % 12), r = 11 + ((i * 7) % 9); return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.76}" transform="rotate(${(i * 41) % 180} ${x} ${y})" fill="${['#c08a48', '#f1dab0', '#a4702c', '#d9a768', '#8a5a2a'][(i * 3) % 5]}"/>`; })}
      <g class="a-bob" style="--i:0"><circle cx="172" cy="138" r="66" fill="#fff6e2"/><path d="M130 142 l18 -38 40 -8 28 30 -10 40 -46 14z" fill="#c08a48"/><path d="M130 142 l44 -8 14 -38 M174 134 l32 32 M174 134 l-14 46" stroke="#8a5a2a" stroke-width="3" fill="none"/><circle cx="172" cy="138" r="66" fill="none" stroke="#1a1818" stroke-width="9"/><path d="M125 185 L78 232" stroke="#1a1818" stroke-width="17" stroke-linecap="round"/></g>
      <rect y="278" width="300" height="52" fill="#1a1818"/><text x="22" y="311" font-size="20" font-weight="700" fill="#f1dab0">One grain at a time</text>`),
    tender: svg(300, '#cfc4ee', `
      ${range(4, (i) => `<g class="a-cell" style="--i:${i * 5}"><rect x="24" y="${24 + i * 55}" width="252" height="46" rx="10" fill="#fff"/><circle cx="48" cy="${47 + i * 55}" r="11" fill="${['#f2672a', '#2f8f6b', '#e0a81f', '#5a4a8a'][i]}"/><rect x="70" y="${36 + i * 55}" width="${[104, 84, 112, 92][i]}" height="8" rx="4" fill="#1a1818"/><rect x="70" y="${51 + i * 55}" width="${[62, 74, 48, 66][i]}" height="6" rx="3" fill="#b9b1cc"/><rect x="212" y="${37 + i * 55}" width="50" height="20" rx="10" fill="${i ? '#e8e2f7' : '#ffc94d'}"/></g>`)}
      <text x="24" y="274" font-size="20" font-weight="700" letter-spacing="-.5" fill="#2b2050">Every tender, one list</text>`),
    indra: svg(380, '#22304a', `
      <g fill="none" stroke="#4a6293" stroke-width="1.5"><circle cx="150" cy="180" r="112"/><ellipse cx="150" cy="180" rx="50" ry="112"/><path d="M38 180H262M54 122H246M54 238H246"/></g>
      <g class="a-flow" fill="none" stroke="#f2a27f" stroke-width="2"><path d="M96 112L186 146L226 226L130 254L82 196L186 146"/><path d="M96 112L82 196M130 254L186 146"/></g>
      ${[[96, 112, 9], [186, 146, 15], [226, 226, 8], [130, 254, 11], [82, 196, 7]].map(([x, y, s], i) => `<g class="a-bob" style="--i:${i}"><circle cx="${x}" cy="${y}" r="${s}" fill="${i === 1 ? '#f2672a' : '#e8e4e0'}"/></g>`).join('')}
      <text x="24" y="354" font-size="34" font-weight="700" letter-spacing="-1" fill="#e8e4e0">INDRA</text>`),
    veda: svg(360, '#66705d', `
      <rect x="66" y="48" width="184" height="250" rx="8" fill="#4b5444" transform="rotate(5 158 173)"/><rect x="58" y="42" width="184" height="250" rx="8" fill="#fbf8f3"/>
      <text x="150" y="76" font-size="15" font-weight="700" text-anchor="middle" fill="#1a1818">Question paper</text><path d="M78 90H222" stroke="#1a1818"/>
      ${range(4, (i) => `<g class="a-cell" style="--i:${i * 6}"><text x="78" y="${120 + i * 44}" font-size="13" font-weight="600" fill="#1a1818">${i + 1}</text><rect x="94" y="${110 + i * 44}" width="${[104, 92, 108, 80][i]}" height="6" rx="3" fill="#b9b1a5"/><rect x="94" y="${123 + i * 44}" width="${[70, 84, 52, 62][i]}" height="6" rx="3" fill="#ddd6cb"/><circle cx="216" cy="${117 + i * 44}" r="8" fill="${['#a9bf9a', '#a9bf9a', '#f4c95d', '#f0997b'][i]}"/></g>`)}
      <text x="24" y="336" font-size="24" font-weight="700" letter-spacing="-.5" fill="#f3f1ea">VedaAI</text>`),
    cattle: svg(300, '#e3b98f', `
      <path d="M98 116C62 110 46 84 52 50C62 76 84 88 114 92H186C216 88 238 76 248 50C254 84 238 110 202 116L240 122C236 146 214 152 200 146C200 190 184 236 150 236S100 190 100 146C86 152 64 146 60 122z" fill="#5a3220"/>
      <path d="M150 104l13 34-13 28-13-28z" fill="#fbf3e8"/><ellipse cx="150" cy="212" rx="30" ry="19" fill="#e0a58a"/><g fill="#1a1818"><circle cx="122" cy="146" r="6"/><circle cx="178" cy="146" r="6"/><circle cx="140" cy="212" r="3.5"/><circle cx="160" cy="212" r="3.5"/></g>
      <g fill="none" stroke="#1a1818" stroke-width="4" stroke-linecap="round"><path d="M28 58V28H58M242 28H272V58M272 242V272H242M58 272H28V242"/></g>
      <path class="a-draw" pathLength="1" d="M40 256H260" stroke="#f2672a" stroke-width="5"/>`),
    doorway: svg(600, '#f2c230', `
      <g fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="15"><path d="M-10 190 L310 130"/><path d="M-10 372 L310 412"/><path d="M52 90 L92 520"/><path d="M236 90 L210 520"/></g>
      <path class="a-flow" d="M66 236 L80 370 L222 390 L230 222" fill="none" stroke="#1a1818" stroke-width="5" stroke-dasharray="2 11" stroke-linecap="round"/>
      ${[[66, 236, '#22304a'], [230, 222, '#a4552c']].map(([x, y, c]) => `<g transform="translate(${x - 24} ${y - 72})"><path d="M-6 74 V24 a30 30 0 0 1 60 0 V74z" fill="#fff"/><path d="M0 74 V24 a24 24 0 0 1 48 0 V74z" fill="${c}"/><circle cx="38" cy="44" r="3.500" fill="#f2c230"/></g>`).join('')}
      <g class="a-bob" style="--i:0"><g transform="translate(104 340)"><path d="M4 42 q0 -14 14 -15 l11 -17 q3 -5 10 -5 h30 q7 0 11 5 l12 17 q12 2 12 15 v10 H4z" fill="#1a1818"/><path d="M34 26 l8 -13 h11 v13z M58 26 V13 h11 l9 13z" fill="#bfe0e6"/><rect x="44" y="-5" width="22" height="9" rx="3" fill="#fff"/><circle cx="26" cy="53" r="10" fill="#1a1818"/><circle cx="26" cy="53" r="4" fill="#fff"/><circle cx="82" cy="53" r="10" fill="#1a1818"/><circle cx="82" cy="53" r="4" fill="#fff"/></g></g>
      <text x="150" y="124" text-anchor="middle" font-size="44" font-weight="800" letter-spacing="-2" fill="#1a1818">DoorWay</text>
      <rect x="40" y="444" width="220" height="58" rx="29" fill="#1a1818"/><text x="150" y="480" text-anchor="middle" font-size="19" font-weight="700" fill="#fff">Door to door taxi</text>`),
    scale: svg(330, '#dcecf1', `
      <g fill="none" stroke="#2f6f7d" stroke-opacity="0.35" stroke-width="1.500"><circle cx="150" cy="330" r="290"/><circle cx="150" cy="330" r="200"/><circle cx="150" cy="330" r="118"/><circle cx="150" cy="330" r="52"/></g>
      <path d="M58 96 q50 -44 124 -22 q24 8 40 -4 q6 -18 20 -20 q-2 14 -8 22 q8 4 14 14 q-16 2 -26 -4 q-34 34 -92 32 q-50 0 -72 -18z" fill="#2f6f7d"/><circle cx="84" cy="93" r="3" fill="#fff"/>
      <g fill="#1a1818"><ellipse cx="131" cy="172" rx="10" ry="8"/><ellipse cx="149" cy="173" rx="8" ry="6"/><ellipse cx="171" cy="172" rx="14" ry="10"/></g><path d="M146 178 l-8 13 M150 178 v14 M154 178 l9 13 M126 165 l-9 -9 M131 164 l-3 -11" stroke="#1a1818" stroke-width="2.500" stroke-linecap="round"/>
      <circle cx="150" cy="246" r="21" fill="#f2672a"/><circle cx="156" cy="241" r="8" fill="#a4360d"/>
      <g class="a-bob" style="--i:1"><rect x="133" y="296" width="34" height="14" rx="7" fill="#7a8670"/></g>
      <text x="18" y="30" font-size="16" font-weight="700" fill="#1a1818">How small is small?</text>`),
    civic: svg(430, '#4a3540', `
      <g transform="translate(62 46)">
        <rect width="176" height="350" rx="28" fill="#120e10"/><rect x="8" y="8" width="160" height="334" rx="21" fill="#dfe3d4"/>
        <g fill="none" stroke="#fff" stroke-width="9"><path d="M8 118 L168 82"/><path d="M52 8 L86 342"/><path d="M8 236 L168 262"/><path d="M128 8 L112 342"/></g>
        <path d="M8 292 Q60 262 90 300 T168 288 V322 Q168 342 147 342 H29 Q8 342 8 322z" fill="#a9c4cf"/>
        <path class="a-flow" d="M56 224 L74 122 L118 176" fill="none" stroke="#4a3540" stroke-width="3"/>
        ${[[56, 224], [74, 122], [118, 176]].map(([x, y], i) => `<g class="a-bob" style="--i:${i}"><path d="M${x} ${y} c-20 -22 -15 -42 0 -42 s20 20 0 42z" fill="${i === 2 ? '#22304a' : '#f2672a'}"/><circle cx="${x}" cy="${y - 27}" r="5" fill="#fff"/></g>`).join('')}
        <rect x="62" y="16" width="52" height="14" rx="7" fill="#120e10"/>
      </g>`),
    echo: svg(340, '#f2672a', `
      <g fill="#1a1818">${range(15, (i) => {
        const h = [30, 58, 96, 60, 120, 172, 110, 206, 132, 176, 90, 128, 62, 84, 34][i];
        return `<rect class="a-wave" style="--i:${i}" x="${27 + i * 17}" y="${160 - h / 2}" width="8" height="${h}" rx="4"/>`;
      })}</g><text x="27" y="308" font-size="17" font-weight="600" fill="#1a1818">Speak once.</text>`),
    vault: svg(320, '#cbb7bd', `
      ${[['#4a3540', 0], ['#a4552c', 1], ['#1a1818', 2]].map(([c, i]) => `
      <g class="a-fan" style="--i:${i}"><rect x="48" y="${58 + i * 46}" width="204" height="126" rx="14" fill="${c}"/>
      <rect x="66" y="${78 + i * 46}" width="28" height="20" rx="4" fill="#d9a94e"/></g>`).join('')}
      <g fill="none" stroke="#e8e4e0" stroke-width="2.5"><path d="M212 246 q10 -10 20 0"/><path d="M207 239 q15 -14 30 0"/></g>
      <circle cx="222" cy="252" r="2.5" fill="#e8e4e0"/>`),
    habit: svg(290, '#efe9e1', `
      <g>${range(35, (i) => `<rect class="a-cell" style="--i:${i}" x="${30 + (i % 7) * 35}" y="${36 + Math.floor(i / 7) * 35}" width="28" height="28" rx="7" fill="${[3, 9, 16, 25].includes(i) ? '#dcd3c8' : i > 30 ? '#dcd3c8' : ['#e9b79c', '#d98256', '#a4552c'][(i * 5) % 3]}"/>`)}</g>
      <text x="30" y="246" font-size="17" font-weight="600" fill="#1a1818">Keep the streak</text>`),
    canvas: svg(260, '#f3f0ea', `
      <g fill="#cfc6bb">${range(80, (i) => `<circle cx="${15 + (i % 10) * 30}" cy="${17 + Math.floor(i / 10) * 32}" r="1.4"/>`)}</g>
      <rect x="44" y="52" width="104" height="66" rx="10" fill="#7a8670"/><rect x="168" y="138" width="92" height="66" rx="10" fill="#fff" stroke="#1a1818" stroke-width="1.5"/>
      <path class="a-flow" d="M148 85 C200 85 160 171 168 171" stroke="#1a1818" stroke-width="2" fill="none"/>
      <rect x="38" y="46" width="116" height="78" fill="none" stroke="#3f72e0" stroke-width="1.5"/>
      <g fill="#fff" stroke="#3f72e0" stroke-width="1.5"><rect x="34" y="42" width="8" height="8"/><rect x="150" y="42" width="8" height="8"/><rect x="34" y="120" width="8" height="8"/><rect x="150" y="120" width="8" height="8"/></g>
      <g class="a-cursor"><path d="M196 92 l0 24 l7 -6 l6 12 l5 -3 l-6 -11 l9 -1z" fill="#f2672a"/><rect x="214" y="116" width="50" height="20" rx="10" fill="#f2672a"/><text x="239" y="130" font-size="11" font-weight="600" text-anchor="middle" fill="#1a1818">Ayush</text></g>`),
    system: svg(390, '#66705d', `
      <text x="28" y="122" font-size="104" font-weight="700" fill="#efeee6" letter-spacing="-5">Aa</text>
      <g>${['#efeee6', '#c3cbb5', '#93a084', '#f2672a', '#1a1818'].map((c, i) => `<circle cx="${46 + i * 51}" cy="176" r="19" fill="${c}"/>`).join('')}</g>
      <g transform="translate(28 224)"><rect width="122" height="46" rx="23" fill="#1a1818"/><text x="61" y="28" fill="#efeee6" font-size="14" font-weight="600" text-anchor="middle">Button</text>
      <rect x="146" width="98" height="46" rx="23" fill="#efeee6"/><circle class="a-switch" cx="169" cy="23" r="17" fill="#66705d"/></g>
      <g transform="translate(28 302)"><rect width="244" height="8" rx="4" fill="#4b5444"/><rect width="150" height="8" rx="4" fill="#efeee6"/><circle cx="150" cy="4" r="11" fill="#f2672a"/>
      <rect y="32" width="70" height="26" rx="13" fill="none" stroke="#efeee6"/><rect x="80" y="32" width="94" height="26" rx="13" fill="none" stroke="#efeee6"/><rect x="184" y="32" width="60" height="26" rx="13" fill="#efeee6"/></g>`),
    sprint: svg(300, '#e4dccf', `
      ${[['#f4c95d', 30, 36, -5, 'Problem'], ['#f0997b', 152, 28, 4, 'Sketch'], ['#a9bf9a', 36, 158, 3, 'Build'], ['#a7b9da', 158, 152, -4, 'Demo']].map(([c, x, y, r, t], i) => `
      <g class="a-bob" style="--i:${i}"><g transform="rotate(${r} ${x + 55} ${y + 55})"><rect x="${x}" y="${y}" width="112" height="112" fill="${c}"/><text x="${x + 14}" y="${y + 94}" font-size="17" font-weight="600" fill="#1a1818">${t}</text><text x="${x + 14}" y="${y + 34}" font-size="13" fill="#1a1818" font-family="var(--mono)">${i + 1}</text></g></g>`).join('')}`),
    carousel: svg(370, '#c4b0b0', `
      ${['#22304a', '#5a6b5c', '#f2672a'].map((c, i) => `<g class="a-fan" style="--i:${i}"><rect x="${36 + i * 22}" y="${44 + i * 22}" width="184" height="234" rx="12" fill="${c}"/></g>`).join('')}
      <text font-size="30" font-weight="700" fill="#1a1818" letter-spacing="-1"><tspan x="98" y="150">Agents,</tspan><tspan x="98" y="184">without</tspan><tspan x="98" y="218">the hype</tspan></text>
      <g fill="#1a1818"><rect x="98" y="290" width="22" height="6" rx="3"/><circle cx="131" cy="293" r="3" opacity=".4"/><circle cx="143" cy="293" r="3" opacity=".4"/></g>`),
    manifesto: svg(440, '#312e81', `
      <circle cx="222" cy="104" r="136" fill="#f2672a"/>
      <text font-size="66" font-weight="800" letter-spacing="-3" fill="#f3eeec"><tspan x="22" y="250">Build</tspan><tspan x="22" y="312">it in</tspan><tspan x="22" y="374">public</tspan></text>
      <path d="M22 404H278" stroke="#f3eeec" stroke-width="2"/>`),
    marks: svg(300, '#2b2626', `
      <g stroke="#463e3e"><path d="M150 0V300M0 150H300"/></g>
      <g fill="#e8e4e0"><path d="M75 38 L112 112 H92 L75 76 L58 112 H38z"/><path d="M225 34 l36 20 v42 l-36 20 l-36 -20 v-42z M225 56 l-17 10 v20 l17 10 l17 -10 v-20z" fill-rule="evenodd" fill="#f2672a"/>
      <path d="M34 228h20l12 -34l18 62l12 -28h20" fill="none" stroke="#e8e4e0" stroke-width="9" stroke-linejoin="round"/>
      <path d="M182 262 l30 -56 l17 28 l12 -16 l28 44z"/></g>`),
    me: `<div class="pin-me"><span lang="hi">आयुष</span><img src="images/portrait-cutout.webp" alt="" loading="lazy" /></div>`,
    you: `<div class="pin-you"><b>+</b><strong>Your project could be pinned here</strong></div>`
  };

  /* id, room, index inside that room, height ÷ width, artwork */
  const PINS = [
    { id: 'indra', room: 'ai', i: 1, r: 1.27 },
    { id: 'me', r: 1.36, name: 'The person behind the pins', label: 'Ayush', action: 'card' },
    { id: 'rag', room: 'ai', i: 0, r: 1.2 },
    { id: 'pizza', room: 'web', i: 1, r: 0.78 },
    { id: 'doorway', room: 'app', i: 0, r: 1.43 },
    { id: 'roven', room: 'web', i: 3, r: 0.7 },
    { id: 'canvas', room: 'uiux', i: 0, r: 0.87 },
    { id: 'p-connect', room: 'graphic', r: 1.227, img: 'images/posters/open-to-connect.webp', name: 'Open to Connect', label: 'Graphic Design', desc: 'A clipboard on a picnic cloth, a lot of pasta and one very hungry cat.', tags: ['Poster', 'LinkedIn'] },
    { id: 'github-trophy', room: 'wins', r: 1.285, img: 'images/wins/github-trophy.webp', name: 'The GitHub cup', label: 'Winner', desc: 'A very large trophy, a pair of sunglasses and one happy winner.', tags: ['Hackathon'] },
    { id: 'monks', room: 'web', i: 4, r: 0.7 },
    { id: 'veda', room: 'web', i: 8, r: 1.2 },
    { id: 'sand', room: 'ai', i: 2, r: 1.1 },
    { id: 'civic', room: 'app', i: 1, r: 1.43 },
    { id: 'p-blue', room: 'graphic', r: 1.247, img: 'images/posters/blue-locker.webp', name: 'The blue locker', label: 'Graphic Design', desc: 'A locker door full of stickers, doodles and real hackathon photos.', tags: ['Collage', 'Photos'] },
    { id: 'mauli', room: 'web', i: 0, r: 0.78 },
    { id: 'cattle', room: 'web', i: 9, r: 1 },
    { id: 'tender', room: 'ai', i: 3, r: 1 },
    { id: 'sgu-team', room: 'wins', r: 0.76, img: 'images/wins/sgu-team.webp', name: 'SGU Hack X 1.0', label: 'Won', desc: 'A 36-hour national hackathon at SDGI Global University in October 2026. Team Buzz Bizz took home ₹11,000.', tags: ['36 hours','Team Buzz Bizz'] },
    { id: 'scale', room: 'web', i: 7, r: 1.1 },
    { id: 'designer', room: 'web', i: 5, r: 0.7 },
    { id: 'p-pasta', room: 'graphic', r: 1.247, img: 'images/posters/code-bhi-creamy.webp', name: 'Code bhi creamy, pasta bhi creamy', label: 'Graphic Design', desc: 'Pasta khate-khate code bhi likhte hain.', tags: ['Poster', 'LinkedIn'] },
    { id: 'echo', room: 'app', i: 2, r: 1.13 },
    { id: 'manifesto', room: 'graphic', i: 3, r: 1.47 },
    { id: 'ide-bootcamp', room: 'wins', r: 1.33, img: 'images/wins/ide-bootcamp.webp', name: 'IDE Bootcamp 2026', label: 'Winner', desc: 'Innovation, Design and Entrepreneurship Bootcamp, Edition 3, at SGT University from 20 to 24 April 2026.', tags: ['AICTE','Ministry of Education'] },
    { id: 'hidden', room: 'web', i: 6, r: 0.7 },
    { id: 'system', room: 'uiux', i: 1, r: 1.3 },
    { id: 'p-toast', room: 'graphic', r: 1.247, img: 'images/posters/ai-engineer.webp', name: 'AI Engineer', label: 'Graphic Design', desc: 'Full stack, crispy on both sides. Toast and avocado do the talking.', tags: ['Poster', 'LinkedIn'] },
    { id: 'p-pink', room: 'graphic', r: 1.772, img: 'images/posters/pink-locker.webp', name: 'Where’d all the time go?', label: 'Graphic Design', desc: 'The inside of a pink locker: win photos, a hackathon kit and a very thick GenAI book.', tags: ['Collage', 'Photos'] },
    { id: 'shunyethra', room: 'web', i: 2, r: 0.78 },
    { id: 'vault', room: 'app', i: 3, r: 1.07 },
    { id: 'revibe', room: 'wins', r: 1.31, img: 'images/wins/revibe.webp', name: 'Revibe', label: 'Winner', desc: 'Winner at Revibe, Thapar Institute. Trophy, medal and blazer.', tags: ['Thapar Institute'] },
    { id: 'carousel', room: 'graphic', i: 2, r: 1.23 },
    { id: 'sih-2025', room: 'wins', r: 0.6, img: 'images/wins/sih-2025.webp', name: 'Smart India Hackathon 2025', label: 'National finalist', desc: 'The national finals at Sri Sai Ram Engineering College in Chennai.', tags: ['Chennai'] },
    { id: 'sprint', room: 'uiux', i: 2, r: 1 },
    { id: 'p-matcha', room: 'graphic', r: 1.247, img: 'images/posters/eligibility.webp', name: 'Eligibility', label: 'Graphic Design', desc: 'A job post turned around: three iced matchas and an honest list.', tags: ['Poster', 'LinkedIn'] },
    { id: 'habit', room: 'app', i: 4, r: 0.97 },
    { id: 'marks', room: 'graphic', i: 4, r: 1 },
    { id: 'you', r: 0.72, name: 'Start a project with me', label: 'Open slot', action: 'hire' }
  ].map((p) => {
    if (!p.room || p.img) return p;
    const room = rooms[p.room];
    if (room.worlds) {
      const w = room.worlds[p.i];
      return { ...p, name: w.name, label: room.title, desc: `${w.prints.length} pieces on this line: ${w.prints.map((x) => x.title).join(', ')}.`, tags: w.cat.split(' · ') };
    }
    const w = room.projects[p.i];
    return { ...p, name: w.name, live: w.live, label: w.live ? 'Live site' : w.url ? 'Code on GitHub' : room.title, desc: w.desc, tags: w.tags, img: w.img, url: w.url };
  });
  window.PORTFOLIO.art = ART; // room screens reuse the pin artwork
  const byId = Object.fromEntries(PINS.map((p) => [p.id, p]));
  const artOf = (p) => (p.img ? `<img src="${p.img}" alt="" loading="lazy" />` : ART[p.id]);

  /* ------------------------------------------------------------------------
     PINBOARD: masonry, filters, saving, spotlight tilt, expanding detail
     ------------------------------------------------------------------------ */
  function initBoard() {
    const wall = $('#boardWall');
    const chips = $('#boardChips');
    const empty = $('#boardEmpty');
    const modal = $('#pinModal');
    const KEY = 'portfolio-saved-pins';
    let filter = 'all';
    let saved = new Set();
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (Array.isArray(raw)) saved = new Set(raw.filter((id) => byId[id]));
    } catch (e) {}

    const els = {};
    PINS.forEach((p) => {
      const el = document.createElement('article');
      el.className = 'pin';
      el.dataset.id = p.id;
      el.innerHTML = `
        <button class="pin__open" type="button" aria-label="Open pin: ${p.name}"${p.action ? '' : ' aria-haspopup="dialog"'}>
          <span class="pin__art" style="aspect-ratio:1/${p.r}">${artOf(p)}</span>
          <span class="pin__name">${p.name}</span>
          <span class="pin__label">${p.label}</span>
        </button>
        ${p.action ? '' : '<button class="pin__save" type="button"></button>'}`;
      els[p.id] = el;
    });

    const visible = () => PINS.filter((p) => filter === 'all' || (filter === 'saved' ? saved.has(p.id) : p.room === filter));
    const colCount = () => (innerWidth > 1240 ? 5 : innerWidth > 900 ? 4 : innerWidth > 620 ? 3 : 2);
    let cols = [];
    const more = $('#boardMore');               // phones start with a short wall
    const FIRST = 11;
    let whole = false;

    function layout(animate) {
      const from = {};
      if (animate && !still) $$('.pin', wall).forEach((el) => { from[el.dataset.id] = el.getBoundingClientRect(); });
      const n = colCount();
      const all = visible();
      const cut = n === 2 && !whole && all.length > FIRST + 2;
      const list = cut ? all.slice(0, FIRST) : all;
      more.hidden = !cut;
      more.textContent = `Show all ${all.length} pins`;
      const heights = Array(n).fill(0);
      cols = heights.map((_, i) => {
        const c = document.createElement('div');
        c.className = 'board__col';
        c.dataset.speed = [0, 1, 0.35, 1.2, 0.15][i];
        return c;
      });
      list.forEach((p) => {
        const k = heights.indexOf(Math.min(...heights));
        heights[k] += p.r + 0.3;
        cols[k].appendChild(els[p.id]);
      });
      wall.replaceChildren(...cols);
      empty.hidden = list.length > 0;
      requestTick();
      if (!animate || still) return;
      drift();
      list.forEach((p, i) => {
        const el = els[p.id];
        const a = from[p.id];
        const b = el.getBoundingClientRect();
        const opts = { duration: 560, easing: 'cubic-bezier(0.22,1,0.36,1)', fill: 'backwards' };
        if (a) el.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], opts);
        else el.animate([{ opacity: 0, transform: 'scale(0.9)' }, { opacity: 1, transform: 'none' }], { ...opts, delay: i * 25 });
      });
    }

    function paintSaved() {
      PINS.forEach((p) => {
        const b = $('.pin__save', els[p.id]);
        if (!b) return;
        const on = saved.has(p.id);
        b.textContent = on ? 'Saved' : 'Save';
        b.setAttribute('aria-pressed', String(on));
        b.setAttribute('aria-label', `${on ? 'Unsave' : 'Save'} ${p.name}`);
      });
      $('#savedCount').textContent = saved.size;
    }

    function toggleSave(id, btn) {
      if (saved.has(id)) saved.delete(id);
      else saved.add(id);
      try { localStorage.setItem(KEY, JSON.stringify([...saved])); } catch (e) {}
      paintSaved();
      if (!still) btn.animate([{ transform: 'scale(0.82)' }, { transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 320, easing: 'ease-out' });
      if (filter === 'saved') layout(true);
    }

    chips.addEventListener('click', (e) => {
      const chip = e.target.closest('button');
      if (!chip || chip.dataset.filter === filter) return;
      filter = chip.dataset.filter;
      $$('button', chips).forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
      layout(true);
      if (wall.getBoundingClientRect().top < 0) $('#board').scrollIntoView({ behavior: 'instant' });
    });
    more.addEventListener('click', () => {
      const next = visible()[FIRST];
      whole = true;
      layout(true);
      $('.pin__open', els[next.id]).focus({ preventScroll: true });
    });

    wall.addEventListener('click', (e) => {
      const pin = e.target.closest('.pin');
      if (!pin) return;
      const save = e.target.closest('.pin__save');
      const p = byId[pin.dataset.id];
      if (save) toggleSave(p.id, save);
      else if (p.action === 'card') $('#openAbilityCard').click();
      else if (p.action === 'hire') $('.hero [data-open-hire]').click();
      else if (e.target.closest('.pin__open')) openPin(p);
    });

    /* Pointer tilt + spotlight */
    if (fine && !still) {
      wall.addEventListener('pointermove', (e) => {
        const art = e.target.closest('.pin')?.querySelector('.pin__art');
        if (!art) return;
        const r = art.getBoundingClientRect();
        const x = clamp((e.clientX - r.left) / r.width, 0, 1);
        const y = clamp((e.clientY - r.top) / r.height, 0, 1);
        art.style.setProperty('--mx', `${x * 100}%`);
        art.style.setProperty('--my', `${y * 100}%`);
        art.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
        art.style.setProperty('--rx', `${(0.5 - y) * 9}deg`);
      });
      wall.addEventListener('pointerout', (e) => {
        const pin = e.target.closest('.pin');
        if (!pin || pin.contains(e.relatedTarget)) return;
        const art = $('.pin__art', pin);
        art.style.setProperty('--rx', '0deg');
        art.style.setProperty('--ry', '0deg');
      });
    }

    /* Detail view: the pin's artwork grows into the dialog */
    const card = $('.pinm__card', modal);
    let current = null;
    let opener = null;
    let closing = false;

    function fill(p) {
      current = p;
      $('#pinmArt').innerHTML = artOf(p);
      const drawn = $('#pinmArt > svg');
      $('#pinmArt').style.background = drawn ? drawn.firstElementChild.getAttribute('fill') : '';
      if (drawn && colCount() === 2) drawn.setAttribute('preserveAspectRatio', 'xMidYMid meet'); // show the whole drawing on phones
      $('#pinmArt').classList.toggle('is-photo', !!p.img);
      $('#pinmLabel').textContent = p.label;
      $('#pinmTitle').textContent = p.name;
      $('#pinmDesc').textContent = p.desc;
      $('#pinmTags').innerHTML = p.tags.map((t) => `<li>${t}</li>`).join('');
      $('#pinmRoom').hidden = !!p.url;
      $('#pinmRoom').textContent = p.room === 'wins' ? 'Walk the hall of wins' : `Open the ${p.label} room`;
      $('#pinmVisit').hidden = !p.url;
      if (p.url) $('#pinmVisit').href = p.url;
      $('#pinmVisit').textContent = p.live ? 'Visit the live site' : 'See the code';
      paintModalSave();
      const more = PINS.filter((x) => x.room === p.room && x.id !== p.id).slice(0, 4);
      $('#pinmMore').innerHTML = more.map((x) => `<button type="button" data-more="${x.id}" aria-label="Open pin: ${x.name}">${artOf(x)}</button>`).join('');
      card.scrollTop = 0;
    }
    function paintModalSave() {
      const on = saved.has(current.id);
      $('#pinmSave').textContent = on ? 'Saved' : 'Save';
      $('#pinmSave').setAttribute('aria-pressed', String(on));
    }
    function growFrom(rect) {
      const art = $('#pinmArt');
      const b = art.getBoundingClientRect();
      return `translate(${rect.left - b.left}px,${rect.top - b.top}px) scale(${rect.width / b.width},${rect.height / b.height})`;
    }

    function openPin(p) {
      opener = $('.pin__open', els[p.id]);
      const rect = $('.pin__art', els[p.id]).getBoundingClientRect();
      fill(p);
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      $('#pinmClose').focus({ preventScroll: true });
      if (still) return;
      const ease = 'cubic-bezier(0.22,1,0.36,1)';
      card.classList.add('is-moving');
      $('#pinmArt').animate([{ transform: growFrom(rect) }, { transform: 'none' }], { duration: 560, easing: ease })
        .finished.then(() => card.classList.remove('is-moving'), () => {});
      $('.pinm__backdrop').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      $('.pinm__plate').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380 });
      $$('.pinm__info > *').forEach((el, i) =>
        el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 140 + i * 45, easing: ease, fill: 'backwards' }));
    }

    function closePin(after) {
      if (modal.hidden || closing) return;
      const done = () => {
        closing = false;
        modal.hidden = true;
        document.body.style.overflow = '';
        if (after) after();
        else if (opener) opener.focus({ preventScroll: true });
      };
      if (still) return done();
      closing = true;
      const a = modal.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
      a.finished.then(done, done);
    }

    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-pin]')) return closePin();
      const more = e.target.closest('[data-more]');
      if (more) {
        fill(byId[more.dataset.more]);
        opener = $('.pin__open', els[current.id]);
        $('#pinmClose').focus({ preventScroll: true });
        if (!still) $('.pinm__plate').parentElement.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 320 });
      }
    });
    $('#pinmSave').addEventListener('click', (e) => { toggleSave(current.id, e.currentTarget); paintModalSave(); });
    $('#pinmRoom').addEventListener('click', () => { const room = current.room; closePin(() => (room === 'wins' ? $('#wins').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }) : openRoom(room))); });
    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') return closePin();
      if (e.key !== 'Tab') return;
      const f = $$('button, a', card).filter((el) => !el.hidden);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    /* Phones: pull the sheet down to close it, swipe the artwork for the next pin */
    let t0 = null, way = '', dx = 0, dy = 0;
    const artBox = $('#pinmArt');
    artBox.addEventListener('touchstart', (e) => {
      t0 = e.touches.length === 1 && !closing ? e.touches[0] : null;
      way = ''; dx = dy = 0;
    }, { passive: true });
    artBox.addEventListener('touchmove', (e) => {
      if (!t0 || colCount() !== 2) return;
      dx = e.touches[0].clientX - t0.clientX;
      dy = e.touches[0].clientY - t0.clientY;
      if (!way && Math.hypot(dx, dy) > 8) way = Math.abs(dx) > Math.abs(dy) ? 'x' : dy > 0 && card.scrollTop <= 0 ? 'y' : 'scroll';
      if (way !== 'x' && way !== 'y') return;
      if (e.cancelable) e.preventDefault();
      if (way === 'y') card.style.transform = `translateY(${Math.max(0, dy)}px)`;
      else artBox.firstElementChild.style.transform = `translateX(${dx}px) rotate(${dx * 0.02}deg)`;
    }, { passive: false });
    const letGo = (e) => {
      if (!t0) return;
      t0 = null;
      if (way === 'y') {
        const from = card.style.transform;
        card.style.transform = '';
        if (dy > 110 && e.type === 'touchend') {
          if (!still) card.animate([{ transform: from }, { transform: 'translateY(100%)' }], { duration: 220, easing: 'ease-in', fill: 'forwards' }).finished.then((a) => setTimeout(() => a.cancel(), 260));
          closePin();
        } else if (!still) card.animate([{ transform: from }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.22,1,0.36,1)' });
      } else if (way === 'x') {
        const pic = artBox.firstElementChild;
        const from = pic.style.transform;
        pic.style.transform = '';
        if (Math.abs(dx) < 60 || e.type !== 'touchend') {
          if (!still) pic.animate([{ transform: from }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.22,1,0.36,1)' });
          return;
        }
        const list = visible().filter((p) => !p.action);
        const step = dx < 0 ? 1 : -1;
        const at = list.indexOf(current);
        fill(list[(at + step + list.length) % list.length]);
        opener = $('.pin__open', els[current.id]);
        if (!still) artBox.firstElementChild.animate([{ transform: `translateX(${step * 60}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(0.22,1,0.36,1)' });
      }
    };
    artBox.addEventListener('touchend', letGo);
    artBox.addEventListener('touchcancel', letGo);

    /* Columns drift at different speeds while scrolling */
    function drift() {
      if (still) return;
      const r = wall.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const p = clamp((innerHeight - r.top) / (innerHeight + r.height), 0, 1);
      cols.forEach((c) => { c.style.transform = `translate3d(0,${((1 - p) * 110 * c.dataset.speed).toFixed(1)}px,0)`; });
    }
    onFrame.push(drift);

    let n = colCount();
    window.addEventListener('resize', () => { if (colCount() !== n) { n = colCount(); layout(false); } });
    paintSaved();
    layout(false);
  }

  /* ------------------------------------------------------------------------
     SCROLL FRAME: one rAF per scroll event, shared by every effect
     ------------------------------------------------------------------------ */
  const onFrame = [];
  let queued = false;
  function requestTick() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onFrame.forEach((fn) => fn()); });
  }

  /* Runs fn(dt) every frame, only while el is on screen */
  function whileVisible(el, fn) {
    let raf = 0;
    let last = 0;
    const loop = (t) => { if (document.body.style.overflow !== 'hidden') fn(Math.min(50, t - last)); last = t; raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(loop); }
    }).observe(el);
  }

  /* ------------------------------------------------------------------------
     HERO DEPTH: pointer parallax, scroll parallax, draggable stickers
     ------------------------------------------------------------------------ */
  function initHero() {
    const hero = $('#home');
    if (still) return;
    const movers = $$('.hero__figure, .hero__deva, .sticker', hero);
    const deva = $('.hero__deva', hero);
    const lean = (x, y) => movers.forEach((m) => { m.style.setProperty('--px', x.toFixed(4)); m.style.setProperty('--py', y.toFixed(4)); });
    if (fine) {
      let tx = 0, ty = 0, x = 0, y = 0;
      hero.addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; });
      hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
      whileVisible(hero, () => {
        if (Math.abs(tx - x) + Math.abs(ty - y) < 0.0005) return;
        x += (tx - x) * 0.07;
        y += (ty - y) * 0.07;
        lean(x, y);
      });
    }
    /* Phones that report their tilt move the hero the way a mouse does (event from mobile.js) */
    window.addEventListener('tilt', (e) => {
      if (scrollY > innerHeight) return;
      lean(e.detail.x, e.detail.y);
    });
    onFrame.push(() => { if (scrollY < innerHeight) deva.style.setProperty('--sy', (scrollY / innerHeight).toFixed(4)); });

    $$('.sticker').forEach((s) => {
      let sx, sy, on = false;
      s.addEventListener('pointerdown', (e) => { on = true; sx = e.clientX; sy = e.clientY; s.setPointerCapture(e.pointerId); s.classList.add('held'); });
      s.addEventListener('pointermove', (e) => { if (on) s.style.translate = `${e.clientX - sx}px ${e.clientY - sy}px`; });
      const drop = () => {
        if (!on) return;
        on = false;
        s.classList.remove('held');
        const from = s.style.translate || '0px 0px';
        s.style.translate = '';
        s.animate([{ translate: from }, { translate: '0px 0px' }], { duration: 900, easing: 'linear(0,0.35 8%,1.14 22%,0.93 36%,1.04 52%,0.98 68%,1)' });
      };
      s.addEventListener('pointerup', drop);
      s.addEventListener('pointercancel', drop);
    });
  }

  /* Tape speeds up with scroll velocity and follows its direction */
  function initTape() {
    const tape = $('.tape');
    const run = $('.tape__run', tape);
    run.append(...[1, 2, 3].map(() => { const c = run.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); return c; }));
    if (still) return;
    let x = 0, lastY = scrollY, v = 0, w = run.firstElementChild.offsetWidth;
    new ResizeObserver(() => { w = run.firstElementChild.offsetWidth; }).observe(run.firstElementChild);
    whileVisible(tape, (dt) => {
      const dy = scrollY - lastY;
      lastY = scrollY;
      v += (clamp(dy, -60, 60) - v) * 0.12;
      x = (((x + dt * 0.045 + v * 0.55) % w) + w) % w;
      run.style.transform = `translate3d(${-x.toFixed(1)}px,0,0)`;
    });
  }

  /* ------------------------------------------------------------------------
     BENTO: spotlight, word reveal, skill orbit, Haldwani sky
     ------------------------------------------------------------------------ */
  function initBento() {
    const grid = $('.bento');
    if (fine) {
      grid.addEventListener('pointermove', (e) => {
        $$('.tile', grid).forEach((t) => {
          const r = t.getBoundingClientRect();
          t.style.setProperty('--mx', `${e.clientX - r.left}px`);
          t.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
      });
    }

    const say = $('#sayText');
    const words = say.textContent.trim().split(/\s+/);
    if (!still) {
      say.innerHTML = words.map((w) => `<span>${w}</span>`).join(' ');
      const spans = $$('span', say);
      onFrame.push(() => {
        const r = say.getBoundingClientRect();
        const p = clamp((innerHeight * 0.9 - r.top) / (innerHeight * 0.5), 0, 1);
        spans.forEach((s, i) => s.classList.toggle('lit', p * spans.length > i));
      });
    }

    const orbit = $('#orbit');
    /* Rings turn together, half a step apart, so labels never collide */
    const rings = [
      { rad: 0.2, start: Math.PI / 4, items: ['Python', 'React'] },
      { rad: 0.305, start: 0, items: ['RAG', 'React Native', 'Agents', 'CNN'] },
      { rad: 0.41, start: Math.PI / 4, items: ['Solidity', 'Next.js', 'Figma', 'Node'] }
    ];
    const nodes = [];
    rings.forEach((ring) => {
      const c = document.createElement('i');
      c.className = 'orbit__ring';
      c.style.inset = `${(0.5 - ring.rad) * 100}%`;
      orbit.appendChild(c);
      ring.items.forEach((t, i) => {
        const el = document.createElement('span');
        el.className = 'orbit__node';
        el.textContent = t;
        orbit.appendChild(el);
        nodes.push({ el, ring, a: (i / ring.items.length) * Math.PI * 2 + ring.start });
      });
    });
    let size = orbit.offsetWidth;
    let turn = 0, pace = 1, hover = false;
    const place = (dt) => {
      pace += ((hover ? 0.08 : 1) - pace) * 0.06;
      turn += 0.00013 * dt * pace;
      nodes.forEach((n) => {
        const a = n.a + turn;
        n.el.style.transform = `translate(-50%,-50%) translate(${(Math.cos(a) * n.ring.rad * size).toFixed(1)}px,${(Math.sin(a) * n.ring.rad * size).toFixed(1)}px)`;
      });
    };
    new ResizeObserver(() => { size = orbit.offsetWidth; place(0); }).observe(orbit);
    orbit.addEventListener('pointerenter', () => { hover = true; });
    orbit.addEventListener('pointerleave', () => { hover = false; });
    place(0);
    if (!still) whileVisible(orbit, place);

    /* Sun and moon follow the real time in Haldwani */
    const place$ = $('#skyTile');
    const sky = () => {
      const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
      const [h, m] = parts.split(':').map(Number);
      const t = h + m / 60;
      const day = t >= 6 && t < 18;
      const p = day ? (t - 6) / 12 : ((t + 6) % 24) / 12;
      place$.classList.toggle('is-day', day);
      const orb = $('#skyOrb');
      orb.setAttribute('cx', (40 + p * 320).toFixed(1));
      orb.setAttribute('cy', (120 - Math.sin(p * Math.PI) * 78).toFixed(1));
      $('#skyTime').textContent = `${parts} IST`;
    };
    sky();
    setInterval(sky, 30000);
  }

  /* Footer wordmark: letters lift and light up near the pointer */
  function initWordmark() {
    const mark = $('.wordmark');
    const letters = $$('span', mark);
    if (still) return;
    new IntersectionObserver(([e]) => mark.classList.toggle('in', e.isIntersecting), { threshold: 0.2 }).observe(mark);
    if (!fine) return;
    mark.addEventListener('pointermove', (e) => {
      letters.forEach((l) => {
        const r = l.getBoundingClientRect();
        const k = clamp(1 - Math.abs(e.clientX - (r.left + r.width / 2)) / (r.width * 1.5), 0, 1);
        l.style.setProperty('--k', k.toFixed(3));
      });
    });
    mark.addEventListener('pointerleave', () => letters.forEach((l) => l.style.setProperty('--k', 0)));
  }

  /* Sections rise in as they arrive */
  function initReveals() {
    if (still) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.remove('pre');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -8% 0px' });
    $$('.board__head, .board__chips, .tile').forEach((el) => { el.classList.add('pre'); io.observe(el); });
  }

  initHero();
  initTape();
  initBoard();
  initBento();
  initWordmark();
  initReveals();
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  requestTick();
})();
