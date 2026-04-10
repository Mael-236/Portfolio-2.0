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

// Ferme le menu mobile au clic sur un lien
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

// Ferme le modal en cliquant sur l'overlay
pdfModal.addEventListener('click', e => {
  if (e.target === pdfModal) closePdf();
});

// Ferme le modal avec la touche Échap
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePdf();
});

const certifModal = document.getElementById('certifModal');

function openCertif() {
  certifModal.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Anime les barres de progression avec un léger délai (effet visuel)
  setTimeout(() => {
    certifModal.querySelectorAll('.pix-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.pct + '%';
    });
  }, 120);
}

function closeCertif() {
  certifModal.classList.remove('open');
  document.body.style.overflow = '';

  // Remet les barres à 0 pour la prochaine ouverture
  setTimeout(() => {
    certifModal.querySelectorAll('.pix-bar-fill').forEach(bar => {
      bar.style.width = '0%';
    });
  }, 300);
}

// Ferme le modal certif en cliquant sur l'overlay (hors de la box)
function handleCertifOverlayClick(e) {
  if (e.target === certifModal) closeCertif();
}

// Ferme les deux modaux avec la touche Échap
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
  '.parcours-card, .real-card, .veille-item, .bts-detail'
).forEach(el => {
  el.style.opacity    = '0';
  el.style.transform  = 'translateY(24px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease, border-color 0.2s, background 0.2s';
  observer.observe(el);
});
