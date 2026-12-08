
// ---------- fight-magazine type: hand-drawn titles, JP+EN headlines, cover titles and side kana ----------
const MAG = { cover: false };
// the issue line printed in red on every page: issue number, date and price
function magIssue() {
  const st = S.stats, vol = (st.wins + st.losses + (st.draws || 0)) + 1, d = new Date();
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  const txt = `VOL.${vol} ★ ${date} ★ 特大号 ★ ¥580 ★ 格闘カード通信`;
  document.documentElement.style.setProperty('--issue', JSON.stringify(txt));
  return txt;
}
// split a title into slightly uneven letters, like hand-drawn marker
const EMOJI_RE = /\p{Extended_Pictographic}|️|‍/u;
let wobSeed = 1;
const wr = () => { wobSeed = (wobSeed * 16807) % 2147483647; return wobSeed / 2147483647; };
function wobText(text) {
  const frag = document.createDocumentFragment();
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); continue; }
    const w = document.createElement('span'); w.className = 'wbw';
    for (const ch of [...part]) {
      const s = document.createElement('span');
      if (EMOJI_RE.test(ch)) { s.className = 'emo'; s.textContent = ch; w.appendChild(s); continue; }
      s.className = 'wb'; s.textContent = ch;
      s.style.cssText = `--r:${((wr() - .5) * 7).toFixed(1)}deg;--y:${((wr() - .5) * .09).toFixed(3)}em;--s:${(.95 + wr() * .1).toFixed(3)}`;
      w.appendChild(s);
    }
    frag.appendChild(w);
  }
  return frag;
}
function wob(el) {
  for (const n of [...el.childNodes]) {
    if (n.nodeType === 3) { if (n.textContent.trim() || n.textContent) n.replaceWith(wobText(n.textContent)); }
    else if (n.nodeType === 1 && !n.classList.contains('wb') && !n.classList.contains('wbw') && !n.classList.contains('emo') && n.tagName !== 'SMALL' && n.tagName !== 'BR' && n.tagName !== 'IMG') wob(n);
  }
}
const hasLooseText = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) || [...el.children].some(c => !c.classList.contains('wbw') && !c.classList.contains('emo') && !c.classList.contains('wb') && c.tagName !== 'SMALL' && c.tagName !== 'BR' && c.tagName !== 'IMG' && hasLooseText(c));
const WOB_SEL = '.mt,.box>h1,.box>h2,#announce,#slam,.logo .l1,.logo .l2,#vsOv .vs,#vsOv .nm,#selOv .pname,.bb h2,.intro .bname,#loadOv .ltitle,.clan h2';
// Japanese on top, English underneath, for headlines and section labels
const JP = {
  'your collection': 'コレクション', 'your cards': '手持ちカード', "storm's meter": 'ストームメーター', fighter: 'ファイター', 'body type': '体型', 'skin tone': '肌の色',
  'face shape': '顔の形', eyes: '目', eyebrows: '眉', 'eye colour': '瞳の色', marks: '特徴', haircut: '髪型', colour: '髪色', style: 'スタイル', 'second colour': 'サブカラー',
  headwear: '帽子', eyewear: 'メガネ', 'music volume': 'BGM音量', 'sound effects': '効果音', graphics: '画質', 'skip legendary cutscenes': '必殺演出スキップ',
  'retro filter (soft blur + grain)': 'レトロフィルター', 'crt scanlines': 'ブラウン管', 'announcer voice': '実況ボイス', 'announcer volume': '実況音量',
  wins: '勝利', losses: '敗北', 'win rate': '勝率', 'best win streak': '最多連勝', 'favorite element': '得意属性', 'packs opened': '開封パック', 'rarest card owned': '最高レア',
  'matches played in each dojo': '道場別試合数', 'bosses beaten': '撃破ボス', 'rounds won': '勝ちラウンド', 'rounds lost': '負けラウンド', 'best combo': '最大コンボ',
  'cards played': '使用カード', ultimates: '必殺技', 'powers used': 'パワー使用', 'special rule': '特別ルール', 'classic dojo': 'クラシック道場', 'fire dojo': '炎の道場',
  'water dojo': '水の道場', 'snow dojo': '雪の道場', "sensei's temple": '師範の寺', challenger: '挑戦者', opponent: '対戦相手', master: '達人', aggressive: '攻撃型',
  defensive: '防御型', patient: '持久型', 'belt test': '昇段試験', 'final challenge': '最終決戦', 'lava! tap fast to jump out!': '溶岩だ！連打で脱出！', 'phantom strikes! dodge!': '幽霊の襲撃！よけろ！',
};
const HL_SEL = '.box h3,.crl,.setrow label,.stat small,.resgrid small,.mapinfo h3,.ev h3,.intro .btitle,#vsOv .ttl,.clan .cs';
function hlDecorate(el) {
  el.dataset.hl = 1;
  const en = el.textContent.replace(/\p{Extended_Pictographic}|️/gu, '').replace(/:$/, '').trim(), key = en.toLowerCase().replace(/\s+/g, ' ');
  const jp = JP[key] || (key.startsWith('belt test') ? '昇段試験' : key.includes('dojo master') ? '道場の主' : key.startsWith('bosses beaten') ? '撃破ボス' : null);
  if (!jp) return;
  const inner = el.innerHTML; el.innerHTML = `<span class="hlj">${jp}</span><span class="hle">${inner}</span>`;
}
// the vertical Japanese title down the side of each screen
const SIDE_KANA = { menuOv: '格闘カード通信', selOv: '対戦相手選択', custOv: '着せ替え', cardsOv: 'カード図鑑', statsOv: '戦績データ', endOv: '試合結果', achOv: '実績一覧', setOv: '設定',
  mapOv: '道場マップ', clanOv: '道場選び', packOv: 'パック開封', loadoutOv: '出撃準備', rulesOv: '遊び方', pauseOv: '一時停止', introOv: '挑戦者現る', loadOv: '次号予告' };
const MIRROR = ['custOv', 'endOv', 'statsOv', 'cardsOv', 'achOv', 'setOv', 'mapOv', 'packOv', 'loadoutOv', 'rulesOv', 'clanOv', 'pauseOv'];
let magBusy = false, magSyncQ = false;
function magDecorate() {
  if (magBusy) return; magBusy = true;
  try {
    document.querySelectorAll(WOB_SEL).forEach(el => { if (hasLooseText(el)) wob(el); });
    document.querySelectorAll(HL_SEL).forEach(el => { if (!el.dataset.hl && !el.querySelector('.hlj')) hlDecorate(el); });
  } finally { magBusy = false; }
  if (!magSyncQ) { magSyncQ = true; requestAnimationFrame(magSync); }
}
function topOverlay() {
  let top = null;
  for (const id of [...SCREENS, 'loadOv']) { const el = $(id); if (el && !el.classList.contains('hide') && !el.classList.contains('fade')) top = id; }
  return top;
}
function magSync() {
  magSyncQ = false;
  const id = topOverlay(), ct = $('coverTitle'), sk = $('sideKana');
  // vertical side title
  const creator = id === 'custOv' && $('custOv').classList.contains('creator');
  const kana = HUB.on ? '新宿ネオン通り' : id === 'cardsOv' && /deck/i.test(($('cardsBox') || {}).textContent || '') ? 'デッキ構築' : creator ? 'キャラ作成' : SIDE_KANA[id];
  if (kana && state !== 'title') { if (sk.dataset.k !== kana) { sk.dataset.k = kana; sk.innerHTML = kana + '<small>' + (creator ? 'CREATE' : 'SPECIAL') + '</small>'; } sk.classList.add('on'); }
  else sk.classList.remove('on');
  sk.classList.toggle('left', id === 'custOv' || id === 'selOv');
  // the big page title overlapping the page edge (or the fighter, when the page sits to the side)
  const box = id && MIRROR.includes(id) ? $(id).querySelector('.box') : null, head = box && box.querySelector(':scope>h1,:scope>h2');
  if (!box || !head) { ct.classList.remove('on'); ct.dataset.t = ''; document.querySelectorAll('.box.hasCover').forEach(b => { b.classList.remove('hasCover'); b.style.paddingTop = ''; }); return; }
  const text = (head.dataset.txt || head.textContent).replace(/\p{Extended_Pictographic}|️/gu, '').trim();
  head.dataset.txt = text; head.classList.add('covered'); box.classList.add('hasCover');
  if (ct.dataset.t !== text) { ct.dataset.t = text; ct.textContent = text; wob(ct); ct.classList.remove('on'); void ct.offsetWidth; }
  ct.classList.add('on');
  const L = box.offsetLeft, T = box.offsetTop, W = box.offsetWidth;
  if (L > innerWidth * .42) { // panel on the right: the title sits over the fighter on the left
    ct.classList.add('side'); ct.style.left = (innerWidth < 640 ? 14 : 70) + 'px'; ct.style.top = Math.round(innerHeight * .1) + 'px'; ct.style.maxWidth = Math.max(160, L - 80) + 'px'; box.style.paddingTop = '';
  } else {
    ct.classList.remove('side'); ct.style.maxWidth = Math.min(innerWidth - 24, W + 120) + 'px'; ct.style.left = Math.max(8, L - 16) + 'px';
    const h = ct.offsetHeight; ct.style.top = Math.max(4, T - h * .58) + 'px';
    box.style.paddingTop = Math.max(36, Math.round(h * .5) + 22) + 'px';
  }
}
new MutationObserver(magDecorate).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
addEventListener('resize', () => requestAnimationFrame(magSync));
magIssue();
// load the magazine fonts early; cards drawn before they arrive are redrawn after
if (document.fonts) {
  Promise.all(['400 20px "Mochiy Pop One"', '400 20px "Dela Gothic One"', '900 20px "M PLUS Rounded 1c"', '600 20px "Oswald"'].map(f => document.fonts.load(f).catch(() => {})))
    .then(() => { for (const k in imgCache) delete imgCache[k]; requestAnimationFrame(magSync); });
}
// ---------- the main menu as a magazine cover, with your fighter as the cover star ----------
function coverCam() {
  MAG.cover = true; $('menuOv').classList.add('cover');
  const p = playerPeng; p.baseX = 0; p.offX = 0; p.rotY = .22; p.showcase = false;
  oppPeng.g.visible = oppPeng.blob.visible = false;
  const narrow = innerWidth < 720;
  camTo(narrow ? V(0, 1.75, 4.6) : V(0, 1.45, 3.7), narrow ? V(0, 1.45, 0) : V(0, 1.12, 0), .7);
  setTimeout(() => { if (MAG.cover && state === 'menu') { pAct(p, pick(['flex', 'fistpump', 'spinpose'])); setFace(p, 'smug', 2.5); } }, 500);
}
function coverOff() { if (!MAG.cover) return; MAG.cover = false; oppPeng.g.visible = oppPeng.blob.visible = true; layout(); }
const cvBtn = (a, jp, en, extra = '') => `<button class="btn" data-a="${a}" ${extra}><span class="hlj">${jp}</span><span>${en}</span></button>`;
