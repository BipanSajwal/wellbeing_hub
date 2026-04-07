const savedTheme = localStorage.getItem('themePreference');
if (savedTheme) {
  document.documentElement.setAttribute('data-theme', savedTheme);
}

// Mobile menu toggle
function toggleMenu() {
  document.getElementById('mobile-menu').classList.toggle('open');
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('themePreference', theme);

  document.querySelectorAll('.theme-toggle').forEach((button) => {
    const label = button.querySelector('.theme-toggle__label');
    const icon = button.querySelector('.theme-toggle__icon');
    const nextTheme = theme === 'dark' ? 'Light' : 'Dark';

    button.setAttribute('aria-label', `Switch to ${nextTheme.toLowerCase()} mode`);

    if (label) {
      label.textContent = nextTheme;
    }

    if (icon) {
      icon.textContent = theme === 'dark' ? '☀' : '◐';
    }
  });
}

// Accordion toggle
function toggleAccordion(trigger) {
  const content = trigger.nextElementSibling;
  const isOpen = content.classList.contains('open');
  // Close all
  document.querySelectorAll('.accordion-content').forEach(c => c.classList.remove('open'));
  document.querySelectorAll('.accordion-trigger').forEach(t => t.classList.remove('open'));
  if (!isOpen) {
    content.classList.add('open');
    trigger.classList.add('open');
  }
}

// Toast notification
function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function openOfferModal() {
  const modal = document.getElementById('offer-modal');
  if (!modal) {
    return;
  }

  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');
}

function closeOfferModal() {
  const modal = document.getElementById('offer-modal');
  if (!modal) {
    return;
  }

  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  sessionStorage.setItem('offerModalSeen', 'true');
}

// Intersection Observer for fade-in animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
    }
  });
}, { threshold: 0.1 });

document.addEventListener('DOMContentLoaded', () => {
  applyTheme(document.documentElement.getAttribute('data-theme') || 'light');

  document.querySelectorAll('.fade-in').forEach(el => {
    el.style.animationPlayState = 'paused';
    observer.observe(el);
  });

  document.querySelectorAll('.theme-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
  });

  const offerModal = document.getElementById('offer-modal');
  if (offerModal) {
    offerModal.querySelectorAll('[data-offer-close]').forEach(control => {
      control.addEventListener('click', closeOfferModal);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && offerModal.classList.contains('open')) {
        closeOfferModal();
      }
    });

    if (!sessionStorage.getItem('offerModalSeen')) {
      window.setTimeout(openOfferModal, 500);
    }
  }
});
