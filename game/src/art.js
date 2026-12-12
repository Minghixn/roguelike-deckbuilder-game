// TIDEWARDEN art: every character, card scene and icon is an SVG drawn in code.
// No image files, no copied art — flat silhouettes with lantern-gold accents.

const P = {
  gold: "#ffc95e", pale: "#fff3d6", teal: "#3fd6c0", deep: "#0a3247",
  coral: "#ff8a70", violet: "#c49af2", green: "#8df0b2", ink: "#2a1a4a",
};

export function heroArt() {
  return `<svg viewBox="0 0 220 260" role="img" aria-label="The Tidewarden">
    <ellipse cx="110" cy="246" rx="72" ry="12" fill="rgba(0,0,0,.45)"/>
    <path d="M110 34 C74 58 62 104 66 150 L54 238 C84 252 138 252 166 238 L154 148 C158 102 146 58 110 34Z" fill="#12506b"/>
    <path d="M110 34 C86 52 76 88 80 128 L70 236 C96 246 128 246 150 236 L140 126 C144 86 134 52 110 34Z" fill="#1b6a84"/>
    <path d="M66 150 L54 238 C74 248 96 252 112 252 L104 140Z" fill="#0d4258"/>
    <circle cx="110" cy="74" r="27" fill="#f2c79b"/>
    <path d="M80 74 C80 44 96 30 110 30 C126 30 141 45 140 74 C132 56 122 50 110 50 C98 50 88 56 80 74Z" fill="#0d4258"/>
    <path d="M84 66 C96 54 124 54 136 66 L132 84 C120 74 100 74 88 84Z" fill="#ffb35c"/>
    <circle cx="100" cy="76" r="3.4" fill="#12303c"/><circle cx="121" cy="76" r="3.4" fill="#12303c"/>
    <path d="M101 90 Q110 96 120 90" stroke="#8a4d2c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M86 104 Q110 118 134 104 L130 126 Q110 136 90 126Z" fill="#ff8a70"/>
    <path d="M148 120 L196 84" stroke="#7a4a22" stroke-width="8" stroke-linecap="round"/>
    <path d="M196 84 L196 66" stroke="#7a4a22" stroke-width="6" stroke-linecap="round"/>
    <circle cx="196" cy="104" r="34" fill="rgba(255,201,94,.30)"/>
    <rect x="180" y="82" width="32" height="42" rx="8" fill="#2b1c08" stroke="${P.gold}" stroke-width="3.5"/>
    <path d="M196 90 C188 102 188 112 196 120 C204 112 204 102 196 90Z" fill="#ffe9b0"/>
    <circle cx="196" cy="108" r="6" fill="#ffb35c"/>
    <path d="M72 132 L40 176" stroke="#12506b" stroke-width="17" stroke-linecap="round"/>
    <path d="M40 176 L26 150" stroke="#dfe9ec" stroke-width="6" stroke-linecap="round"/>
    <path d="M26 150 L18 128 L36 142Z" fill="#eaf6f2"/>
    <circle cx="110" cy="152" r="9" fill="${P.gold}" stroke="#fff0bd" stroke-width="3"/>
  </svg>`;
}

function eyes(x1, x2, y, r = 5, color = "#ffe9b0") {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>
          <circle cx="${x1}" cy="${y}" r="${r * 0.45}" fill="#081c28"/><circle cx="${x2}" cy="${y}" r="${r * 0.45}" fill="#081c28"/>`;
}
function teeth(x, y, n, w, h, flip = 1) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const tx = x + i * w;
    s += `<path d="M${tx} ${y} L${tx + w / 2} ${y + h * flip} L${tx + w} ${y}Z" fill="#f4ecd8"/>`;
  }
  return s;
}

const ENEMY_ART = {
  eel: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="222" rx="86" ry="11" fill="rgba(0,0,0,.45)"/>
    <path d="M30 196 C70 150 60 118 104 104 C150 90 168 66 150 40 C196 52 214 92 196 128 C182 156 140 160 118 140 C96 120 74 132 66 164 C60 190 44 204 30 196Z" fill="#2e7d6b"/>
    <path d="M44 188 C76 150 70 124 106 110" stroke="#57b894" stroke-width="13" fill="none" stroke-linecap="round"/>
    <path d="M150 40 L128 14 L168 22Z" fill="#57b894"/><path d="M196 128 L228 112 L218 150Z" fill="#57b894"/>
    <circle cx="172" cy="76" r="9" fill="#ffe9b0"/><circle cx="174" cy="76" r="4" fill="#081c28"/>
    <path d="M168 104 Q190 112 204 98" stroke="#0b3529" stroke-width="6" fill="none" stroke-linecap="round"/>${teeth(176, 106, 3, 9, 11)}
    <circle cx="96" cy="96" r="6" fill="rgba(141,240,178,.8)"/><circle cx="76" cy="122" r="4.5" fill="rgba(141,240,178,.7)"/></svg>`,
  brute: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="222" rx="92" ry="11" fill="rgba(0,0,0,.45)"/>
    <path d="M52 210 L44 118 C46 74 80 46 120 46 C160 46 194 74 196 118 L188 210Z" fill="#5d6e63"/>
    <path d="M62 200 L58 122 C62 88 88 66 120 66 C152 66 178 88 182 122 L178 200Z" fill="#71836f"/>
    <circle cx="84" cy="74" r="15" fill="#d9cfb8"/><circle cx="84" cy="74" r="7" fill="#8a7d5f"/>
    <circle cx="152" cy="62" r="12" fill="#d9cfb8"/><circle cx="152" cy="62" r="5.5" fill="#8a7d5f"/>
    <circle cx="122" cy="54" r="10" fill="#ff9d8a"/><circle cx="66" cy="112" r="10" fill="#ff9d8a"/><circle cx="176" cy="108" r="9" fill="#d9cfb8"/>
    ${eyes(98, 142, 108, 7, "#ffd76a")}
    <path d="M92 146 Q120 132 148 146 L142 164 Q120 154 98 164Z" fill="#22301f"/>${teeth(100, 148, 4, 10, 10)}
    <path d="M48 140 C18 132 8 104 24 84 C40 100 52 104 62 100 C56 118 58 132 48 140Z" fill="#8a5a44"/>
    <path d="M192 140 C222 132 232 104 216 84 C200 100 188 104 178 100 C184 118 182 132 192 140Z" fill="#8a5a44"/></svg>`,
  jelly: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="224" rx="70" ry="10" fill="rgba(0,0,0,.4)"/>
    <circle cx="120" cy="104" r="74" fill="rgba(196,154,242,.20)"/>
    <path d="M48 118 C48 62 82 34 120 34 C158 34 192 62 192 118 C168 104 150 122 132 108 C120 122 102 104 88 116 C74 104 60 124 48 118Z" fill="#9a6fd6"/>
    <path d="M66 104 C70 66 92 48 120 48 C148 48 170 66 174 104 C150 92 138 106 122 96 C106 106 88 92 66 104Z" fill="#b98fe8"/>
    <circle cx="120" cy="76" r="17" fill="#e9d5ff"/><circle cx="120" cy="76" r="8" fill="#7a4fc0"/>
    ${eyes(94, 146, 104, 5.5, "#fff")}
    <path d="M66 122 C58 156 76 176 64 210 M94 128 C88 164 104 184 94 216 M120 130 C116 166 128 188 120 218 M146 128 C152 164 136 184 146 216 M174 122 C182 156 164 176 176 210" stroke="#c49af2" stroke-width="8" fill="none" stroke-linecap="round"/>
    <path d="M80 126 C74 152 88 168 80 196 M160 126 C166 152 152 168 160 196" stroke="#ff9dd2" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  squid: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="222" rx="78" ry="11" fill="rgba(0,0,0,.45)"/>
    <path d="M120 22 C156 52 168 92 162 132 L78 132 C72 92 84 52 120 22Z" fill="#c45a7a"/>
    <path d="M120 36 C146 60 154 92 150 124 L90 124 C86 92 94 60 120 36Z" fill="#dd7d9b"/>
    <path d="M82 60 L44 38 L58 84Z" fill="#a84466"/><path d="M158 60 L196 38 L182 84Z" fill="#a84466"/>
    ${eyes(98, 142, 106, 8, "#fff")}
    <path d="M106 130 Q120 140 134 130" stroke="#5e1f36" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M84 134 C74 168 92 186 78 214 M106 138 C100 172 114 190 104 218 M134 138 C140 172 126 190 136 218 M156 134 C166 168 148 186 162 214" stroke="#c45a7a" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="168" r="9" fill="${P.ink}"/><circle cx="188" cy="182" r="12" fill="${P.ink}"/><circle cx="170" cy="150" r="6" fill="${P.ink}"/></svg>`,
  wraith: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="224" rx="68" ry="10" fill="rgba(0,0,0,.4)"/>
    <path d="M120 30 C160 44 176 84 170 128 L182 214 L150 192 L128 220 L106 194 L82 218 L66 190 L56 214 L66 126 C60 82 80 44 120 30Z" fill="#3d7d8c"/>
    <path d="M120 44 C148 56 160 88 156 124 L164 196 L140 178 L122 200 L104 178 L84 198 L76 124 C72 88 92 56 120 44Z" fill="#57a3b5"/>
    <path d="M84 62 C70 40 52 38 40 22 M156 62 C170 40 188 38 200 22 M96 48 C90 28 76 20 66 8 M144 48 C150 28 164 20 174 8" stroke="#ff8a70" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="92" r="30" fill="#dff7ef"/>
    <ellipse cx="108" cy="90" rx="6" ry="10" fill="#0a3247"/><ellipse cx="132" cy="90" rx="6" ry="10" fill="#0a3247"/>
    <ellipse cx="120" cy="112" rx="8" ry="12" fill="#0a3247"/>
    <path d="M78 150 C56 146 44 128 48 110 M162 150 C184 146 196 128 192 110" stroke="#3d7d8c" stroke-width="13" fill="none" stroke-linecap="round"/></svg>`,
  angler: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="220" rx="92" ry="11" fill="rgba(0,0,0,.45)"/>
    <path d="M34 140 C40 88 84 58 132 62 C182 66 210 96 208 132 C206 172 168 198 116 196 C68 194 30 178 34 140Z" fill="#3a4a72"/>
    <path d="M52 142 C58 102 92 80 130 82 C168 84 190 106 188 134 C186 164 156 182 118 180 C80 178 48 168 52 142Z" fill="#4c6196"/>
    <path d="M120 62 C126 34 148 22 172 28" stroke="#2c3a5c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="180" cy="34" r="26" fill="rgba(255,233,176,.35)"/><circle cx="180" cy="34" r="12" fill="#ffe9b0"/>
    <circle cx="86" cy="112" r="9" fill="#ffd76a"/><circle cx="84" cy="112" r="4" fill="#081c28"/>
    <path d="M44 148 Q104 176 176 146 L168 172 Q104 196 52 170Z" fill="#141f38"/>${teeth(58, 156, 8, 13, 15)}${teeth(66, 178, 7, 13, -11)}
    <path d="M196 118 L230 96 L224 146Z" fill="#2c3a5c"/><path d="M96 190 L82 216 L124 204Z" fill="#2c3a5c"/></svg>`,
  choirist: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="224" rx="66" ry="10" fill="rgba(0,0,0,.4)"/>
    <path d="M120 36 C154 52 166 92 162 134 L174 216 L146 196 L124 222 L102 196 L78 218 L68 134 C64 90 86 52 120 36Z" fill="#4a3a72"/>
    <path d="M120 50 C144 62 152 94 150 130 L156 198 L134 182 L118 202 L100 180 L84 198 L88 128 C86 92 96 62 120 50Z" fill="#63509a"/>
    <circle cx="120" cy="88" r="27" fill="#e8e2f4"/>
    <ellipse cx="109" cy="84" rx="5" ry="8" fill="#241743"/><ellipse cx="131" cy="84" rx="5" ry="8" fill="#241743"/>
    <ellipse cx="120" cy="106" rx="10" ry="14" fill="#241743"/>
    <path d="M92 60 Q120 44 148 60 L144 74 Q120 62 96 74Z" fill="${P.gold}"/>
    <text x="36" y="86" font-size="34" fill="#c49af2" font-family="Georgia">♪</text>
    <text x="182" y="70" font-size="28" fill="#c49af2" font-family="Georgia">♫</text>
    <text x="196" y="128" font-size="24" fill="#9a7fd6" font-family="Georgia">♪</text></svg>`,
  titan: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="224" rx="98" ry="11" fill="rgba(0,0,0,.5)"/>
    <path d="M38 216 L30 120 L58 58 L104 34 L150 40 L196 74 L208 140 L200 216Z" fill="#4c5e5a"/>
    <path d="M56 208 L50 128 L74 76 L110 56 L146 60 L180 88 L188 142 L182 208Z" fill="#637a72"/>
    <path d="M74 76 L58 30 M96 62 L92 18 M150 58 L166 16 M178 86 L206 52" stroke="#ff8a70" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="28" r="9" fill="#ffb35c"/><circle cx="92" cy="16" r="8" fill="#ff8a70"/><circle cx="168" cy="14" r="9" fill="#ffb35c"/>
    ${eyes(96, 144, 106, 8, "#ffd76a")}
    <path d="M84 148 Q120 132 156 148 L148 172 Q120 158 92 172Z" fill="#1d2b26"/>${teeth(94, 150, 5, 12, 12)}
    <path d="M40 150 C12 142 4 112 20 90 C34 108 46 112 56 106 C50 126 52 142 40 150Z" fill="#3d4f4a"/>
    <path d="M200 150 C228 142 236 112 220 90 C206 108 194 112 184 106 C190 126 188 142 200 150Z" fill="#3d4f4a"/>
    <circle cx="120" cy="196" r="13" fill="${P.teal}" stroke="#dff7ef" stroke-width="3"/></svg>`,
  hag: () => `<svg viewBox="0 0 240 240"><ellipse cx="120" cy="222" rx="80" ry="11" fill="rgba(0,0,0,.45)"/>
    <path d="M120 52 C162 66 182 110 178 156 L190 216 L50 216 L62 154 C58 108 78 66 120 52Z" fill="#6e3a5e"/>
    <path d="M120 66 C150 78 164 112 162 150 L170 204 L70 204 L78 148 C76 110 90 78 120 66Z" fill="#8a4d78"/>
    <circle cx="120" cy="88" r="30" fill="#d9b8a6"/>
    <path d="M88 84 C88 52 104 40 120 40 C138 40 152 54 152 84 C140 64 130 58 120 58 C108 58 98 66 88 84Z" fill="#cfd8dc"/>
    ${eyes(108, 132, 88, 5, "#ffd76a")}
    <path d="M104 112 Q120 104 136 112" stroke="#6e2f4a" stroke-width="5" fill="none" stroke-linecap="round"/>${teeth(110, 110, 3, 8, 9)}
    <path d="M92 132 Q120 152 148 132" stroke="#f4ecd8" stroke-width="4" fill="none"/>
    <circle cx="100" cy="140" r="7" fill="#fff6da"/><circle cx="120" cy="147" r="9" fill="#fff6da"/><circle cx="140" cy="140" r="7" fill="#fff6da"/>
    <path d="M66 150 C40 158 30 182 40 202 M174 150 C200 158 210 182 200 202" stroke="#6e3a5e" stroke-width="15" fill="none" stroke-linecap="round"/></svg>`,
  leviathan: () => `<svg viewBox="0 0 320 260"><ellipse cx="160" cy="244" rx="128" ry="12" fill="rgba(0,0,0,.5)"/>
    <path d="M28 168 C30 92 92 40 168 40 C244 40 296 92 294 158 C292 214 236 240 158 240 C82 240 26 220 28 168Z" fill="#2c2a5e"/>
    <path d="M52 164 C56 104 104 64 166 64 C228 64 268 104 268 156 C268 202 224 222 160 222 C98 222 50 206 52 164Z" fill="#3d3a7d"/>
    <path d="M84 66 C70 34 44 26 26 8 M128 50 C122 20 104 8 90 0 M196 50 C204 20 222 8 236 0 M240 68 C256 38 280 28 298 12" stroke="#57a3b5" stroke-width="11" fill="none" stroke-linecap="round"/>
    <circle cx="104" cy="116" r="13" fill="#ffd76a"/><circle cx="102" cy="116" r="6" fill="#140f33"/>
    <circle cx="218" cy="116" r="13" fill="#ffd76a"/><circle cx="220" cy="116" r="6" fill="#140f33"/>
    <circle cx="161" cy="92" r="10" fill="#ff9dd2"/><circle cx="161" cy="92" r="4.5" fill="#140f33"/>
    <path d="M66 176 Q161 216 256 176 L244 208 Q161 240 78 208Z" fill="#140f33"/>
    ${teeth(78, 186, 9, 19, 20)}${teeth(92, 212, 8, 19, -14)}
    <text x="30" y="120" font-size="36" fill="#c49af2" font-family="Georgia">♪</text>
    <text x="272" y="104" font-size="32" fill="#c49af2" font-family="Georgia">♫</text>
    <circle cx="161" cy="146" r="15" fill="${P.gold}" stroke="#fff0bd" stroke-width="4"/></svg>`,
};

export function enemyArt(kind) {
  return (ENEMY_ART[kind] || ENEMY_ART.eel)();
}

// ---- card scenes: gradient sea + one bold emblem ----
const SCENES = {
  lantern: ["#7a4416", "#2b1c08", `<rect x="52" y="18" width="36" height="52" rx="9" fill="#2b1c08" stroke="${P.gold}" stroke-width="4"/><path d="M70 30 C60 44 60 56 70 66 C80 56 80 44 70 30Z" fill="#ffe9b0"/><circle cx="70" cy="52" r="7" fill="#ffb35c"/><circle cx="70" cy="46" r="40" fill="rgba(255,201,94,.22)"/>`],
  wave: ["#12506b", "#06283f", `<path d="M6 62 C26 30 48 78 70 46 C90 18 112 44 134 30 L134 92 L6 92Z" fill="#3fa8c9"/><path d="M6 74 C30 50 52 88 76 60 C98 36 116 56 134 46 L134 92 L6 92Z" fill="#7fd8e8"/><circle cx="112" cy="24" r="7" fill="#dff7ef"/><circle cx="94" cy="16" r="5" fill="#dff7ef"/>`],
  flare: ["#8a3a14", "#33160a", `<circle cx="70" cy="46" r="19" fill="#ffe9b0"/><path d="M70 8 L78 30 L70 24 L62 30Z M70 84 L62 62 L70 68 L78 62Z M32 46 L54 38 L48 46 L54 54Z M108 46 L86 54 L92 46 L86 38Z" fill="#ffb35c"/>`],
  blade: ["#274b63", "#0d2436", `<path d="M34 78 L96 16 L108 12 L104 26 L46 86Z" fill="#dfe9ec"/><path d="M34 78 L22 90 L32 96 L46 86Z" fill="#7a4a22"/><path d="M18 60 C44 44 76 34 116 36" stroke="#7fd8e8" stroke-width="6" fill="none" stroke-linecap="round"/>`],
  foam: ["#1b6a84", "#0a3247", `<circle cx="44" cy="58" r="22" fill="#dff7ef"/><circle cx="76" cy="42" r="27" fill="#bfeef2"/><circle cx="104" cy="62" r="19" fill="#dff7ef"/><circle cx="70" cy="70" r="20" fill="#eafbf6"/>`],
  dart: ["#2e5e4e", "#0f2c22", `<path d="M22 70 L104 26 L96 44 L118 34 L102 58 L84 50 L34 82Z" fill="#8df0b2"/><circle cx="44" cy="66" r="5" fill="#0f2c22"/>`],
  ink: ["#3a2a63", "#170f33", `<circle cx="70" cy="48" r="27" fill="${P.ink}"/><circle cx="44" cy="66" r="15" fill="${P.ink}"/><circle cx="98" cy="64" r="13" fill="#3d2a73"/><circle cx="60" cy="38" r="7" fill="#6e5bb5"/>`],
  mist: ["#4a5e72", "#1c2a3a", `<path d="M14 36 Q44 22 74 36 T126 36 M10 56 Q42 42 72 56 T130 56 M18 76 Q48 62 78 76 T124 76" stroke="#cfe6ee" stroke-width="9" fill="none" stroke-linecap="round"/>`],
  oil: ["#6e4416", "#2b1c08", `<path d="M70 12 C52 40 44 54 44 68 C44 84 56 94 70 94 C84 94 96 84 96 68 C96 54 88 40 70 12Z" fill="#ffb35c"/><path d="M70 40 C62 54 62 64 70 72 C78 64 78 54 70 40Z" fill="#ffe9b0"/>`],
  current: ["#12506b", "#06283f", `<path d="M16 30 C52 14 88 46 124 28 M12 56 C50 38 90 72 128 52 M20 82 C54 66 86 92 120 76" stroke="#7fd8e8" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M112 18 L128 28 L110 36Z M116 42 L132 52 L114 60Z" fill="#dff7ef"/>`],
  twin: ["#12506b", "#06283f", `<path d="M4 52 C28 22 50 66 72 38 C92 14 112 36 136 24 L136 92 L4 92Z" fill="#3fa8c9"/><path d="M4 72 C30 48 54 84 80 58 C102 38 118 54 136 46 L136 92 L4 92Z" fill="#2e7da8"/>`],
  wall: ["#4c5e5a", "#1d2b26", `<rect x="26" y="24" width="88" height="58" rx="6" fill="#71836f"/><path d="M26 44 H114 M26 64 H114 M52 24 V44 M84 24 V44 M68 44 V64 M42 64 V82 M94 64 V82" stroke="#2c3a34" stroke-width="5"/><circle cx="40" cy="32" r="7" fill="#ff9d8a"/><circle cx="102" cy="74" r="6" fill="#d9cfb8"/>`],
  coral: ["#7a3448", "#33121f", `<path d="M70 88 L70 44 M70 58 L46 34 M70 50 L94 28 M46 34 L38 18 M94 28 L104 12 M58 70 L38 56 M84 68 L104 54" stroke="#ff8a70" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="38" cy="16" r="7" fill="#ffb35c"/><circle cx="106" cy="10" r="7" fill="#ffb35c"/>`],
  vortex: ["#1c3a6e", "#0a1836", `<path d="M70 46 m-34 0 a34 34 0 1 1 34 34 a26 26 0 1 0 -26 -26 a17 17 0 1 1 17 17 a9 9 0 1 0 -9 -9" stroke="#7fd8e8" stroke-width="8" fill="none" stroke-linecap="round"/>`],
  harpoon: ["#274b63", "#0d2436", `<path d="M24 82 L100 18" stroke="#dfe9ec" stroke-width="7" stroke-linecap="round"/><path d="M100 18 L84 20 L96 32Z M88 30 L76 34 L86 44Z" fill="#dfe9ec"/><path d="M24 82 C44 92 66 90 86 78" stroke="#c9a86a" stroke-width="5" fill="none"/>`],
  burst: ["#8a3a14", "#33160a", `<path d="M70 10 L80 38 L108 24 L92 48 L122 52 L94 64 L112 86 L84 74 L76 96 L64 72 L36 88 L48 62 L18 56 L46 46 L30 22 L58 36Z" fill="#ffb35c"/><circle cx="70" cy="54" r="14" fill="#ffe9b0"/>`],
  radiant: ["#6e5a14", "#2e2408", `<path d="M70 12 L106 24 L106 52 C106 76 90 88 70 96 C50 88 34 76 34 52 L34 24Z" fill="#ffd76a"/><path d="M70 24 L94 32 L94 52 C94 68 84 78 70 84 C56 78 46 68 46 52 L46 32Z" fill="#fff3d6"/>`],
  breath: ["#1b6a84", "#0a3247", `<circle cx="48" cy="66" r="13" fill="rgba(223,247,239,.85)"/><circle cx="74" cy="46" r="17" fill="rgba(191,238,242,.9)"/><circle cx="100" cy="68" r="11" fill="rgba(223,247,239,.8)"/><circle cx="92" cy="26" r="8" fill="rgba(223,247,239,.7)"/>`],
  bloom: ["#4a6e2e", "#1c2e10", `<path d="M70 92 C70 66 66 52 54 40 M70 92 C72 64 80 50 94 40 M70 92 L70 48" stroke="#57b894" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="50" cy="34" r="15" fill="#b6f06a"/><circle cx="96" cy="34" r="13" fill="#8df0b2"/><circle cx="70" cy="28" r="16" fill="#d8f79a"/>`],
  shell: ["#7a5a3a", "#33240f", `<path d="M70 46 m-36 0 a36 36 0 1 1 36 36 a27 27 0 1 0 -27 -27 a18 18 0 1 1 18 18 a9 9 0 1 0 -9 -9" stroke="#f2d8b8" stroke-width="9" fill="none" stroke-linecap="round"/>`],
  tide: ["#1c3a6e", "#0a1836", `<path d="M92 14 A36 36 0 1 0 92 82 A28 28 0 1 1 92 14Z" fill="#ffe9b0"/><path d="M8 82 C28 66 44 92 66 78 C88 64 106 88 132 74 L132 96 L8 96Z" fill="#3fa8c9"/>`],
  storm: ["#3a3a63", "#14142e", `<ellipse cx="56" cy="38" rx="30" ry="19" fill="#8a93b8"/><ellipse cx="88" cy="34" rx="26" ry="17" fill="#aab3d4"/><path d="M72 52 L56 82 L70 80 L60 98 L88 68 L74 70 L86 52Z" fill="#ffd76a"/>`],
  heart: ["#7a2438", "#33101a", `<path d="M70 88 C30 60 26 34 44 22 C58 13 70 24 70 34 C70 24 82 13 96 22 C114 34 110 60 70 88Z" fill="#ff7a8a"/><path d="M46 34 C52 28 60 30 64 36" stroke="#ffd6dc" stroke-width="6" fill="none" stroke-linecap="round"/>`],
  eel: ["#2e5e4e", "#0f2c22", `<path d="M18 74 C48 74 44 40 74 40 C102 40 100 66 124 58" stroke="#57b894" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="118" cy="56" r="6" fill="#ffe9b0"/><path d="M124 66 L136 58 L132 74Z" fill="#8df0b2"/>`],
  pulse: ["#12506b", "#06283f", `<circle cx="70" cy="48" r="12" fill="#dff7ef"/><circle cx="70" cy="48" r="26" fill="none" stroke="#7fd8e8" stroke-width="7"/><circle cx="70" cy="48" r="40" fill="none" stroke="rgba(127,216,232,.55)" stroke-width="7"/>`],
  spear: ["#274b63", "#0d2436", `<path d="M34 88 L96 24" stroke="#c9a86a" stroke-width="8" stroke-linecap="round"/><path d="M96 24 L116 6 L112 34Z" fill="#dfe9ec"/><path d="M52 66 L38 78 M62 56 L48 68" stroke="#ff8a70" stroke-width="6" stroke-linecap="round"/>`],
  sun: ["#8a5a14", "#33200a", `<circle cx="70" cy="44" r="24" fill="#ffd76a"/><circle cx="70" cy="44" r="34" fill="rgba(255,215,106,.3)"/><path d="M6 84 C28 68 46 92 70 80 C94 68 112 90 134 78 L134 96 L6 96Z" fill="#12506b"/>`],
  beacon: ["#5e4a14", "#241c08", `<path d="M58 92 L64 40 L76 40 L82 92Z" fill="#8a93b8"/><rect x="56" y="18" width="28" height="24" rx="5" fill="#2b1c08" stroke="${P.gold}" stroke-width="3.5"/><circle cx="70" cy="30" r="7" fill="#ffe9b0"/><path d="M56 26 L14 12 L14 44Z M84 26 L126 12 L126 44Z" fill="rgba(255,233,176,.4)"/>`],
  dawn: ["#8a4a2c", "#331c10", `<circle cx="70" cy="62" r="24" fill="#ffb35c"/><path d="M6 78 C28 64 46 86 70 76 C94 66 112 84 134 74 L134 96 L6 96Z" fill="#12506b"/><path d="M30 30 L44 44 M110 30 L96 44 M70 18 L70 34" stroke="#ffe9b0" stroke-width="6" stroke-linecap="round"/>`],
  oath: ["#6e5a14", "#2e2408", `<circle cx="70" cy="48" r="30" fill="none" stroke="${P.gold}" stroke-width="9"/><path d="M70 22 L78 40 L70 34 L62 40Z" fill="#ffe9b0"/><circle cx="70" cy="48" r="9" fill="#ff8a70"/>`],
};

export function cardArt(kind) {
  const [c1, c2, inner] = SCENES[kind] || SCENES.wave;
  const id = "g" + kind;
  return `<svg viewBox="0 0 140 96" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/>
    </linearGradient></defs>
    <rect width="140" height="96" fill="url(#${id})"/>
    <circle cx="18" cy="16" r="3" fill="rgba(255,255,255,.5)"/><circle cx="124" cy="24" r="2.4" fill="rgba(255,255,255,.45)"/>
    <circle cx="112" cy="10" r="1.8" fill="rgba(255,255,255,.4)"/>${inner}</svg>`;
}

// ---- small icons ----
export function intentIcon(kind) {
  const paths = {
    attack: `<path d="M5 19 L17 7 M14 4 L20 4 L20 10 L16 12 L12 8Z M5 15 L9 19 L6 22 L3 19Z" fill="currentColor"/>`,
    block: `<path d="M12 3 L20 6 V12 C20 17 16.5 20 12 22 C7.5 20 4 17 4 12 V6Z" fill="currentColor"/>`,
    buff: `<path d="M12 3 L15 10 L22 11 L16.5 15.5 L18 22 L12 18.5 L6 22 L7.5 15.5 L2 11 L9 10Z" fill="currentColor"/>`,
    debuff: `<path d="M12 3 C8 9 5.5 12.5 5.5 16 A6.5 6.5 0 0 0 18.5 16 C18.5 12.5 16 9 12 3Z" fill="currentColor"/>`,
    venom: `<circle cx="12" cy="10" r="7" fill="currentColor"/><circle cx="9.5" cy="9" r="1.8" fill="#fff"/><circle cx="14.5" cy="9" r="1.8" fill="#fff"/><path d="M8 20 h8 M9.5 17 v5 M14.5 17 v5" stroke="currentColor" stroke-width="2.4"/>`,
    summon: `<path d="M12 4 v16 M4 12 h16" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 24 24">${paths[kind] || paths.attack}</svg>`;
}

export function relicIcon(icon) {
  const shapes = {
    compass: `<circle cx="12" cy="12" r="9" fill="none" stroke="#ffd76a" stroke-width="2.4"/><path d="M15.5 8.5 L13 13 L8.5 15.5 L11 11Z" fill="#ff8a70"/>`,
    heart: `<path d="M12 20 C4 14 3.5 8.5 7 6.5 C9.5 5.2 12 7 12 9 C12 7 14.5 5.2 17 6.5 C20.5 8.5 20 14 12 20Z" fill="#ff7a8a"/>`,
    pearl: `<circle cx="12" cy="13" r="7" fill="#fff6da"/><circle cx="9.5" cy="10.5" r="2.2" fill="#fff"/><path d="M4 19 Q12 14 20 19" stroke="#3fd6c0" stroke-width="2.4" fill="none"/>`,
    ink: `<path d="M7 21 L9 9 H15 L17 21Z" fill="#3d2a73"/><rect x="9" y="5" width="6" height="4" fill="#c9a86a"/><circle cx="12" cy="15" r="2.6" fill="#c49af2"/>`,
    glass: `<path d="M12 3 C8 9 6 12 6 15.5 A6 6 0 0 0 18 15.5 C18 12 16 9 12 3Z" fill="#7fd8e8"/><path d="M12 9 L10 14 h3 L11 18" stroke="#ffd76a" stroke-width="2" fill="none"/>`,
    anchor: `<circle cx="12" cy="5" r="2.6" fill="none" stroke="#ffd76a" stroke-width="2.2"/><path d="M12 8 V20 M5 13 C5 18 8 20.5 12 20.5 C16 20.5 19 18 19 13 M5 13 L3.5 16.5 M5 13 L8.5 14.5 M19 13 L20.5 16.5 M19 13 L15.5 14.5 M8 11 h8" stroke="#ffd76a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`,
    shell: `<path d="M12 12 m-8 0 a8 8 0 1 1 8 8 a5.5 5.5 0 1 0 -5.5 -5.5 a3 3 0 1 1 3 3" stroke="#f2d8b8" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    bell: `<path d="M12 4 C8 6 6.5 10 6.5 14 L5 18 h14 L17.5 14 C17.5 10 16 6 12 4Z" fill="#ffd76a"/><circle cx="12" cy="20.5" r="1.8" fill="#ffb35c"/>`,
  };
  return `<svg viewBox="0 0 24 24">${shapes[icon] || shapes.pearl}</svg>`;
}

export function pileIcon(kind) {
  if (kind === "discard") {
    return `<svg viewBox="0 0 24 24"><path d="M5 4 h11 l3 3 v13 H5Z" fill="#7fd8e8"/><path d="M8 9 l8 8 M16 9 l-8 8" stroke="#0a3247" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  }
  if (kind === "exhaust") {
    return `<svg viewBox="0 0 24 24"><path d="M12 3 C9 8 6.5 10.5 6.5 14.5 A5.5 5.5 0 0 0 17.5 14.5 C17.5 10.5 15 8 12 3Z" fill="#ffb35c"/><path d="M12 10 C10.5 12.5 10 14 10 15.5 A2.2 2.2 0 0 0 14 15.5 C14 14 13.5 12.5 12 10Z" fill="#ffe9b0"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2.5" fill="#17506b" stroke="#7fd8e8" stroke-width="1.6"/><path d="M12 7 C10 10 9.5 12 9.5 13.5 A2.6 2.6 0 0 0 14.5 13.5 C14.5 12 14 10 12 7Z" fill="#ffc95e"/></svg>`;
}

export function backdropArt() {
  let bubbles = "";
  const spots = [[90, 640, 14, 26], [210, 700, 9, 19], [340, 660, 12, 31], [520, 710, 8, 22],
    [700, 650, 13, 28], [880, 700, 9, 20], [1030, 660, 15, 34], [1160, 705, 10, 24],
    [150, 720, 7, 17], [620, 725, 7, 18], [960, 725, 8, 21], [440, 715, 6, 16]];
  for (const [x, y, s, d] of spots) {
    bubbles += `<span class="bubble" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;animation-duration:${d}s"></span>`;
  }
  const rays = [180, 420, 660, 900].map((x) => `<span class="ray" style="left:${x}px"></span>`).join("");
  const floor = `<svg class="seafloor" viewBox="0 0 1280 150" preserveAspectRatio="none">
    <path d="M0 96 C180 62 340 104 520 84 C720 62 880 108 1060 86 C1160 74 1230 88 1280 80 L1280 150 L0 150Z" fill="#03202f"/>
    <path d="M60 150 L60 96 M60 112 L38 92 M60 104 L84 84 M1180 150 L1180 92 M1180 110 L1156 88 M1180 100 L1206 80" stroke="#0d4a5e" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M180 150 C176 118 160 108 148 92 M1100 150 C1104 116 1120 106 1132 90" stroke="#7a3448" stroke-width="8" fill="none" stroke-linecap="round"/>
    <circle cx="148" cy="90" r="7" fill="#ff8a70"/><circle cx="1132" cy="88" r="7" fill="#ff8a70"/>
    <circle cx="84" cy="82" r="6" fill="#ffb35c"/><circle cx="1206" cy="78" r="6" fill="#ffb35c"/>
  </svg>`;
  return rays + bubbles + floor;
}
