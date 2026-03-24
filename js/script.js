// ============================================================
//  CONFIG EMAILJS — À remplir une seule fois ici
//  Compte gratuit : https://www.emailjs.com
//
//  1. PUBLIC KEY  → Account > API Keys > Public Key
//  2. SERVICE ID  → Email Services > votre service Gmail/SMTP
//  3. TEMPLATE ID → Email Templates > ID de chaque template
// ============================================================

const EMAILJS_PUBLIC_KEY = 'VOTRE_PUBLIC_KEY';   // ex: 'aBcDeFgHiJkLmNoPq'

// Template pour le formulaire de contact (contact.html)
// Subject  : [Coach KONE] Nouveau message — {{sujet}}
// From     : {{nom_complet}} <{{email}}>
// Reply-To : {{email}}
// To       : contact@coachkone.com
// Body     :
//   Nom      : {{nom_complet}}
//   Email    : {{email}}
//   Téléphone: {{telephone}}
//   Sujet    : {{sujet}}
//   Message  : {{message}}
//   Date     : {{date}}
const CT_SERVICE_ID  = 'VOTRE_SERVICE_ID';       // ex: 'service_abc123'
const CT_TEMPLATE_ID = 'VOTRE_TEMPLATE_CONTACT'; // ex: 'template_abc123'

// Template pour le lead magnet (index.html + programme-gratuit.html)
// Subject  : [Coach KONE] Nouvelle demande de programme gratuit
// Reply-To : {{email}}
// To       : contact@coachkone.com
// Body     :
//   Email : {{email}}
//   Date  : {{date}}
const LM_SERVICE_ID  = 'VOTRE_SERVICE_ID';       // même service, autre template
const LM_TEMPLATE_ID = 'VOTRE_TEMPLATE_LEAD';    // ex: 'template_xyz789'

// ============================================================
//  INITIALISATION EMAILJS — une seule fois au chargement
// ============================================================
if (typeof emailjs !== 'undefined') {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

// ============================================================
//  LEAD MAGNET — index.html
// ============================================================
window.addEventListener('DOMContentLoaded', function () {
  const leadForm = document.getElementById('leadForm');
  if (!leadForm || typeof emailjs === 'undefined') return;

  leadForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const emailInput = document.getElementById('lead-email');
    const leadBtn    = document.getElementById('leadBtn');
    const msgBox     = document.getElementById('leadMessage');
    const email      = emailInput.value.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      msgBox.textContent = '\u26a0\ufe0f Veuillez saisir une adresse email valide.';
      msgBox.style.cssText = 'display:block;background:#FEE2E2;color:#DC2626;border:1px solid rgba(220,38,38,0.2);margin-top:1rem;padding:0.9rem 1.4rem;border-radius:10px;font-size:0.9rem;font-weight:500;text-align:center;';
      emailInput.focus();
      return;
    }

    leadBtn.disabled = true;
    leadBtn.textContent = 'Envoi\u2026';

    // Ouvre le programme immédiatement
    window.open('https://bit.ly/3XYR02R', '_blank');

    // Notifie via EmailJS (non bloquant)
    emailjs.send(LM_SERVICE_ID, LM_TEMPLATE_ID, {
      email: email,
      date:  new Date().toLocaleString('fr-BE', { dateStyle: 'long', timeStyle: 'short' })
    }).finally(() => {
      msgBox.textContent = '\u2705 Votre programme s\'ouvre\u00a0! V\u00e9rifiez aussi votre bo\u00eete email.';
      msgBox.style.cssText = 'display:block;background:rgba(82,183,136,0.15);color:#52B788;border:1px solid rgba(82,183,136,0.3);margin-top:1rem;padding:0.9rem 1.4rem;border-radius:10px;font-size:0.9rem;font-weight:500;text-align:center;';
      leadBtn.disabled = false;
      leadBtn.textContent = 'Je veux mon programme \u2192';
    });
  });
});

// ============================================================
//  CONTACT — Formulaire EmailJS complet (contact.html)
// ============================================================
(function () {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  // --- Pré-remplissage du sujet via paramètre URL ---
  // ex: contact.html?sujet=nutrition → sélectionne l'option correspondante
  const urlParams  = new URLSearchParams(window.location.search);
  const sujetParam = (urlParams.get('sujet') || '').toLowerCase();
  if (sujetParam) {
    const selectEl = document.getElementById('sujet');
    if (selectEl) {
      const mapping = {
        nutrition:      'Je veux en savoir plus sur vos programmes',
        fitness:        'Je souhaite une séance découverte gratuite',
        transformation: 'Je veux en savoir plus sur vos programmes'
      };
      const targetValue = mapping[sujetParam];
      if (targetValue) {
        for (const opt of selectEl.options) {
          if (opt.value === targetValue) { opt.selected = true; break; }
        }
      }
    }
  }

  // --- Références DOM ---
  const submitBtn = document.getElementById('submitBtn');
  const btnText   = document.getElementById('btnText');
  const msgBox    = document.getElementById('formMessage');

  // --- Règles de validation ---
  const RULES = [
    {
      id: 'nom_complet', errId: 'err-nom_complet',
      test: v => v.trim().length >= 3,
      message: 'Veuillez saisir votre pr\u00e9nom et nom (min. 3 caract\u00e8res).'
    },
    {
      id: 'email', errId: 'err-email',
      test: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
      message: 'Veuillez saisir une adresse email valide.'
    },
    {
      id: 'sujet', errId: 'err-sujet',
      test: v => v !== '',
      message: 'Veuillez choisir un sujet.'
    },
    {
      id: 'message', errId: 'err-message',
      test: v => v.trim().length >= 10,
      message: 'Votre message est trop court (min. 10 caract\u00e8res).'
    }
  ];

  // --- Validation en temps réel ---
  RULES.forEach(rule => {
    const field = document.getElementById(rule.id);
    if (!field) return;
    field.addEventListener('blur',  () => validateField(rule, field));
    field.addEventListener('input', () => { if (rule.test(field.value)) clearFieldError(rule, field); });
  });

  // --- Validation RGPD en temps réel ---
  const rgpdCheck = document.getElementById('rgpd');
  if (rgpdCheck) {
    rgpdCheck.addEventListener('change', function () {
      if (this.checked) {
        document.getElementById('wrap-rgpd').classList.remove('invalid');
        document.getElementById('err-rgpd').textContent = '';
      }
    });
  }

  // --- Soumission ---
  contactForm.addEventListener('submit', function (e) {
    e.preventDefault();
    clearGlobalMessage();

    let firstErrorField = null;

    RULES.forEach(rule => {
      const field = document.getElementById(rule.id);
      if (!validateField(rule, field) && !firstErrorField) firstErrorField = field;
    });

    // Validation RGPD
    const rgpd     = document.getElementById('rgpd');
    const wrapRgpd = document.getElementById('wrap-rgpd');
    const errRgpd  = document.getElementById('err-rgpd');
    if (rgpd && !rgpd.checked) {
      wrapRgpd.classList.add('invalid');
      errRgpd.textContent = 'Vous devez accepter la politique de confidentialit\u00e9.';
      if (!firstErrorField) firstErrorField = rgpd;
    } else if (rgpd) {
      wrapRgpd.classList.remove('invalid');
      errRgpd.textContent = '';
    }

    if (firstErrorField) { firstErrorField.focus(); return; }

    // --- Envoi ---
    setLoading(true);

    const templateParams = {
      nom_complet: contactForm.nom_complet.value.trim(),
      email:       contactForm.email.value.trim(),
      telephone:   contactForm.telephone.value.trim() || 'Non renseign\u00e9',
      sujet:       contactForm.sujet.value,
      message:     contactForm.message.value.trim(),
      date:        new Date().toLocaleString('fr-BE', { dateStyle: 'long', timeStyle: 'short' })
    };

    emailjs.send(CT_SERVICE_ID, CT_TEMPLATE_ID, templateParams)
      .then(() => {
        showGlobalMessage(
          '\u2705 Votre message a bien \u00e9t\u00e9 envoy\u00e9\u00a0! Je vous r\u00e9ponds sous 24h ouvrables.',
          'success'
        );
        contactForm.reset();
        contactForm.querySelectorAll('.valid, .invalid').forEach(el => el.classList.remove('valid', 'invalid'));
        document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
        msgBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      })
      .catch(err => {
        console.error('EmailJS error:', err);
        showGlobalMessage(
          '\u274c Une erreur est survenue. Veuillez r\u00e9essayer ou \u00e9crire \u00e0 contact@coachkone.com',
          'error'
        );
      })
      .finally(() => setLoading(false));
  });

  // --- Helpers ---
  function validateField(rule, field) {
    const ok    = rule.test(field.value);
    const errEl = document.getElementById(rule.errId);
    if (ok) {
      field.classList.remove('invalid'); field.classList.add('valid');
      if (errEl) errEl.textContent = '';
    } else {
      field.classList.remove('valid'); field.classList.add('invalid');
      if (errEl) errEl.textContent = rule.message;
    }
    return ok;
  }

  function clearFieldError(rule, field) {
    field.classList.remove('invalid'); field.classList.add('valid');
    const errEl = document.getElementById(rule.errId);
    if (errEl) errEl.textContent = '';
  }

  function setLoading(loading) {
    submitBtn.disabled = loading;
    if (loading) {
      btnText.textContent = 'Envoi en cours\u2026';
      const spinner = document.createElement('span');
      spinner.className = 'btn-spinner';
      spinner.id = 'btnSpinner';
      submitBtn.appendChild(spinner);
    } else {
      btnText.textContent = 'Envoyer mon message \u2192';
      document.getElementById('btnSpinner')?.remove();
    }
  }

  function showGlobalMessage(text, type) {
    msgBox.textContent = text;
    msgBox.className = 'form-message ' + type;
  }

  function clearGlobalMessage() {
    msgBox.className = 'form-message';
    msgBox.textContent = '';
  }
})();

// ============================================================
//  PROGRAMME GRATUIT — Formulaire de téléchargement
// ============================================================
(function () {
  const pgForm = document.getElementById('pgForm');
  if (!pgForm) return;

  const pgBtn     = document.getElementById('pgBtn');
  const pgBtnText = document.getElementById('pgBtnText');
  const pgMessage = document.getElementById('pgMessage');

  const prenomInput = document.getElementById('pg-prenom');
  const emailInput  = document.getElementById('pg-email');
  const optinInput  = document.getElementById('pg-optin');

  prenomInput.addEventListener('blur',  () => validatePrenom());
  prenomInput.addEventListener('input', () => { if (prenomInput.value.trim().length >= 2) clearError(prenomInput, 'pg-err-prenom'); });

  emailInput.addEventListener('blur',  () => validateEmail());
  emailInput.addEventListener('input', () => { if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim())) clearError(emailInput, 'pg-err-email'); });

  optinInput.addEventListener('change', () => {
    if (optinInput.checked) {
      document.getElementById('pg-wrap-optin').classList.remove('invalid');
      document.getElementById('pg-err-optin').textContent = '';
    }
  });

  pgForm.addEventListener('submit', function (e) {
    e.preventDefault();

    const okPrenom = validatePrenom();
    const okEmail  = validateEmail();
    const okOptin  = validateOptin();

    if (!okPrenom || !okEmail || !okOptin) {
      if (!okPrenom) prenomInput.focus();
      else if (!okEmail) emailInput.focus();
      return;
    }

    pgBtn.disabled = true;
    pgBtnText.textContent = 'Ouverture\u2026';
    const spinner = document.createElement('span');
    spinner.className = 'btn-spinner';
    spinner.id = 'pgSpinner';
    pgBtn.appendChild(spinner);

    window.open('https://bit.ly/3XYR02R', '_blank');

    pgMessage.innerHTML = '\u2705 Votre programme est en route\u00a0!<br>V\u00e9rifiez votre bo\u00eete email dans quelques minutes.<br><small>Pensez \u00e0 v\u00e9rifier vos spams.</small>';
    pgMessage.className = 'pg-form-message success';
    pgMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    pgBtn.disabled = false;
    pgBtnText.textContent = 'Je t\u00e9l\u00e9charge mon programme gratuit \u2192';
    document.getElementById('pgSpinner')?.remove();
  });

  function validatePrenom() {
    const ok = prenomInput.value.trim().length >= 2;
    setFieldState(prenomInput, 'pg-err-prenom', ok, 'Veuillez saisir votre pr\u00e9nom (min. 2 caract\u00e8res).');
    return ok;
  }

  function validateEmail() {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailInput.value.trim());
    setFieldState(emailInput, 'pg-err-email', ok, 'Veuillez saisir une adresse email valide.');
    return ok;
  }

  function validateOptin() {
    const ok   = optinInput.checked;
    const wrap = document.getElementById('pg-wrap-optin');
    const err  = document.getElementById('pg-err-optin');
    if (ok) { wrap.classList.remove('invalid'); err.textContent = ''; }
    else    { wrap.classList.add('invalid');    err.textContent = 'Veuillez cocher cette case pour continuer.'; }
    return ok;
  }

  function setFieldState(field, errId, ok, message) {
    const err = document.getElementById(errId);
    if (ok) {
      field.classList.remove('invalid'); field.classList.add('valid');
      if (err) err.textContent = '';
    } else {
      field.classList.remove('valid'); field.classList.add('invalid');
      if (err) err.textContent = message;
    }
  }

  function clearError(field, errId) {
    field.classList.remove('invalid'); field.classList.add('valid');
    const err = document.getElementById(errId);
    if (err) err.textContent = '';
  }
})();

// ============================================================
//  SERVICES — FAQ accordion
// ============================================================
(function () {
  const faqQuestions = document.querySelectorAll('.faq-question');
  if (!faqQuestions.length) return;

  faqQuestions.forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // Surligner le lien actif dans la nav ancres au scroll
  const progSections = document.querySelectorAll('.prog-section[id]');
  const progNavItems = document.querySelectorAll('.prog-nav-item');

  if (progSections.length && progNavItems.length) {
    const progIO = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          progNavItems.forEach(a => a.classList.remove('active'));
          const active = document.querySelector(`.prog-nav-item[href="#${entry.target.id}"]`);
          if (active) active.classList.add('active');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });

    progSections.forEach(s => progIO.observe(s));
  }
})();

// ============================================================
//  SCROLL REVEAL
// ============================================================
const reveals  = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver(entries => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 100);
    }
  });
}, { threshold: 0.1 });
reveals.forEach(el => observer.observe(el));

// ============================================================
//  NAV — Ombre au scroll
// ============================================================
window.addEventListener('scroll', () => {
  document.querySelector('nav').style.boxShadow =
    window.scrollY > 50 ? '0 4px 20px rgba(0,0,0,0.08)' : 'none';
});

// ============================================================
//  HAMBURGER MENU
// ============================================================
const burger   = document.getElementById('navBurger');
const navLinks = document.getElementById('navLinks');

if (burger && navLinks) {
  burger.addEventListener('click', () => {
    const isOpen = burger.classList.toggle('open');
    navLinks.classList.toggle('open');
    burger.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && burger.classList.contains('open')) {
      burger.classList.remove('open');
      navLinks.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}
