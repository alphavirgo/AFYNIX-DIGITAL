/* ==========================================================
   AFYNIX-DIGITAL — ENTERPRISE ROOT SCRIPT
   Handles: Mobile nav toggle, smooth scroll, contact form validation,
   dynamic year insertion, and back-to-top behavior.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* -----------------------------------------
     1. MOBILE NAVIGATION MENU TOGGLE
  ----------------------------------------- */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen);
    });

    // Close menu automatically on link click
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* -----------------------------------------
     2. DYNAMIC FOOTER YEAR
  ----------------------------------------- */
  const currentYearEl = document.getElementById('currentYear');
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  /* -----------------------------------------
     3. CONTACT FORM VALIDATION & FEEDBACK
  ----------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const messageInput = document.getElementById('contactMessage');

  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');
  const formStatus = document.getElementById('formStatus');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;
      nameError.textContent = '';
      emailError.textContent = '';
      messageError.textContent = '';
      formStatus.textContent = '';
      formStatus.className = 'form-status';

      // Name Validation
      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        nameError.textContent = 'Please enter your full name (minimum 2 characters).';
        isValid = false;
      }

      // Email Validation
      if (!emailRegex.test(emailInput.value.trim())) {
        emailError.textContent = 'Please enter a valid email address.';
        isValid = false;
      }

      // Message Validation
      if (!messageInput.value.trim() || messageInput.value.trim().length < 10) {
        messageError.textContent = 'Please enter a message (minimum 10 characters).';
        isValid = false;
      }

      if (isValid) {
        formStatus.textContent = '🎉 Thank you! Your message has been sent successfully.';
        formStatus.classList.add('success');
        contactForm.reset();

        setTimeout(() => {
          formStatus.textContent = '';
          formStatus.className = 'form-status';
        }, 5000);
      } else {
        formStatus.textContent = 'Please fix the errors above before submitting.';
        formStatus.classList.add('error');
      }
    });
  }

  /* -----------------------------------------
     4. BACK TO TOP BUTTON
  ----------------------------------------- */
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
});