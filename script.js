/* ════════════════════════════════════════
   PORTFOLIO – Mael RIEU
   Fichier : script.js
   ════════════════════════════════════════ */

/* ─── SCROLL PROGRESS ─── */
const progressBar = document.getElementById('progress-bar');

function updateProgress() {
  const scrollTop  = window.scrollY;
  const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
  const pct        = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = pct + '%';
}

/* ─── BACK TO TOP ─── */
const backTop = document.getElementById('back-top');

function updateBackTop() {
  backTop.classList.toggle('visible', window.scrollY > 400);
}

backTop.addEventListener('click', () =>
  window.scrollTo({ top: 0, behavior: 'smooth' })
);

/* ─── ACTIVE NAV ─── */
const sections = document.querySelectorAll('section[id]');
const navLinks  = document.querySelectorAll('.nav-links a');

function updateActiveNav() {
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - 100)
      current = section.getAttribute('id');
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + current)
      link.classList.add('active');
  });
}

/* ─── SCROLL HANDLER ─── */
window.addEventListener('scroll', () => {
  updateProgress();
  updateBackTop();
  updateActiveNav();
}, { passive: true });

/* ─── HAMBURGER MENU ─── */
const hamburger  = document.getElementById('hamburger');
const navLinksEl = document.getElementById('navLinks');

hamburger.addEventListener('click', () =>
  navLinksEl.classList.toggle('open')
);

navLinksEl.querySelectorAll('a').forEach(link =>
  link.addEventListener('click', () => navLinksEl.classList.remove('open'))
);

/* ─── MODAL PDF ─── */
const pdfModal   = document.getElementById('pdfModal');
const modalTitle = document.getElementById('modalTitle');
const modalBody  = document.getElementById('modalBody');

function openPdf(src, title) {
  modalTitle.textContent = title;
  modalBody.innerHTML = `
    <iframe src="${src}" title="${title}">
      <div class="modal-fallback">
        <p>Votre navigateur ne peut pas afficher ce PDF directement.</p>
        <a href="${src}" target="_blank">Télécharger le rapport</a>
      </div>
    </iframe>`;
  pdfModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closePdf() {
  pdfModal.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => { modalBody.innerHTML = ''; }, 300);
}

pdfModal.addEventListener('click', e => {
  if (e.target === pdfModal) closePdf();
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePdf();
});

const certifModal = document.getElementById('certifModal');

function openCertif() {
  certifModal.classList.add('open');
  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    certifModal.querySelectorAll('.pix-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.pct + '%';
    });
  }, 120);
}

function closeCertif() {
  certifModal.classList.remove('open');
  document.body.style.overflow = '';

  setTimeout(() => {
    certifModal.querySelectorAll('.pix-bar-fill').forEach(bar => {
      bar.style.width = '0%';
    });
  }, 300);
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closePdf();
    closeCertif();
  }
});

/* ─── ANIMATION AU SCROLL (IntersectionObserver) ─── */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity   = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll(
  '.parcours-card, .real-card, .bts-detail'
).forEach(el => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(24px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease, border-color 0.2s, background 0.2s';
  observer.observe(el);
});

/* ════════════════════════════════════════
   VEILLE RSS – Chargement dynamique
   ════════════════════════════════════════ */

/* Flux RSS sources.
   Les flux par tag WCCFTech ne retournent que des articles sur ce sujet précis.
   TweakTown et Tom's Hardware sont filtrés par mots-clés ci-dessous. */
const VEILLE_FEEDS = [
  { url: 'https://wccftech.com/tag/nvidia-dlss/feed/', source: 'WCCFTech', filterByKeyword: false },
  { url: 'https://wccftech.com/tag/amd-fsr/feed/',    source: 'WCCFTech', filterByKeyword: false },
  { url: 'https://wccftech.com/tag/intel-xess/feed/', source: 'WCCFTech', filterByKeyword: false },
  { url: 'https://wccftech.com/tag/upscaling/feed/',  source: 'WCCFTech', filterByKeyword: false },
  { url: 'https://www.tweaktown.com/news-feed/',       source: 'TweakTown', filterByKeyword: true },
  { url: 'https://www.tomshardware.com/feeds/all',     source: "Tom's Hardware", filterByKeyword: true },
];

/* Mots-clés pour filtrer les flux génériques */
const UPSCALING_KW = ['dlss', 'fsr', 'xess', 'upscal', 'super resolution', 'frame gen', 'frame generation', 'fidelityfx', 'neural render'];

/* Déduit les tags d'affichage depuis le titre + description */
function inferVeilleTags(title, desc) {
  const t = (title + ' ' + desc).toLowerCase();
  const tags = [];
  if (t.includes('dlss'))                                    tags.push('DLSS');
  if (t.includes('fsr') || t.includes('fidelityfx'))        tags.push('FSR');
  if (t.includes('xess'))                                    tags.push('XeSS');
  if (t.includes('frame gen') || t.includes('frame generation')) tags.push('Frame Gen');
  if (t.includes('neural') || t.includes('upscal'))         tags.push('IA Rendu');
  return tags.length ? tags : ['Upscaling'];
}

/* Formate une date en fr-FR */
function fmtVeilleDate(str) {
  try {
    const d = new Date(str);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return ''; }
}

/* Nettoie le HTML d'une description RSS */
function stripHtml(html) {
  return (html || '').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/gi, ' ').trim();
}

/* Construit le HTML d'une veille-card à partir d'un article */
function buildVeilleCard(article) {
  const tags  = inferVeilleTags(article.title, article.desc);
  const date  = fmtVeilleDate(article.pubDate);
  const title = article.title.length > 90 ? article.title.slice(0, 87) + '…' : article.title;
  const desc  = article.desc.length > 130 ? article.desc.slice(0, 127) + '…' : article.desc;

  return `
    <a class="veille-card veille-item"
       href="${article.link}"
       target="_blank"
       rel="noopener">
      <div class="veille-card-meta">
        <span class="veille-source">${article.source}</span>
        <span class="veille-date">${date}</span>
      </div>
      <h4>${title}</h4>
      ${desc ? `<p>${desc}</p>` : ''}
      <div class="veille-tech-tags">
        ${tags.map(tag => `<span class="veille-tech-tag">${tag}</span>`).join('')}
      </div>
    </a>`;
}

/* Squelette de chargement (même structure que veille-card) */
function buildSkeleton() {
  return `<div class="veille-card veille-skeleton" aria-hidden="true">
    <div class="skel-line skel-short"></div>
    <div class="skel-line skel-long"></div>
    <div class="skel-line skel-medium"></div>
    <div class="skel-tags">
      <div class="skel-tag"></div>
      <div class="skel-tag"></div>
    </div>
  </div>`;
}

/* Charge un flux via rss2json (proxy CORS gratuit) */
async function fetchOneFeed(feed) {
  const api = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}&count=30`;
  try {
    const res  = await fetch(api, { signal: AbortSignal.timeout(8000) });
    const data = await res.json();
    if (data.status !== 'ok') return [];

    return (data.items || []).flatMap(item => {
      const text = (item.title + ' ' + (item.description || '')).toLowerCase();

      /* Filtre par mots-clés pour les flux génériques */
      if (feed.filterByKeyword && !UPSCALING_KW.some(k => text.includes(k))) return [];

      return [{
        title   : item.title || '',
        link    : item.link  || '#',
        desc    : stripHtml(item.description),
        pubDate : item.pubDate || '',
        source  : feed.source,
      }];
    });
  } catch {
    return [];
  }
}

/* Point d'entrée principal – appelé au chargement de la page */
async function fetchVeilleFeeds() {
  const grid = document.getElementById('veille-grid');
  if (!grid) return;

  /* Affiche 6 squelettes pendant le chargement */
  grid.innerHTML = Array(6).fill(buildSkeleton()).join('');

  /* Charge tous les flux en parallèle */
  const results = await Promise.all(VEILLE_FEEDS.map(fetchOneFeed));
  const all = results.flat();

  /* Dédoublonnage par titre exact */
  const seen    = new Set();
  const unique  = all.filter(a => {
    if (!a.title || seen.has(a.title)) return false;
    seen.add(a.title);
    return true;
  });

  /* Tri du plus récent au plus ancien */
  unique.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

  /* Garde les 6 premiers (article N → card N) */
  const top = unique.slice(0, 6);

  if (!top.length) {
    grid.innerHTML = `<p class="veille-empty">Aucun article chargé — vérifiez votre connexion.</p>`;
    return;
  }

  grid.innerHTML = top.map(buildVeilleCard).join('');

  /* Rebranche l'animation IntersectionObserver sur les nouvelles cards */
  grid.querySelectorAll('.veille-item').forEach(el => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(24px)';
    el.style.transition = 'opacity 0.5s ease, transform 0.5s ease, border-color 0.2s, background 0.2s';
    observer.observe(el);
  });
}

/* Lance le chargement dès que la page est prête */
fetchVeilleFeeds();