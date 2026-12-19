/* ==========================================================================
   ESTATEHUB — CONTACT PAGE FORM VALIDATION (FRONTEND DEMO)
   ========================================================================== */

import { showToast } from '../utils/dom.js';

export function initContactPage() {
  const form = document.getElementById('contact-form');
  const successBox = document.getElementById('contact-success');
  const resetDemoBtn = document.getElementById('contact-reset-demo');

  if (!form) return;

  const validators = {
    name: (val) => (val.trim().length >= 2 ? '' : 'Please enter your full name (at least 2 characters).'),
    email: (val) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
        ? ''
        : 'Please enter a valid email address (e.g., name@domain.com).',
    phone: (val) =>
      val.trim() === '' || /^[+\d\s().-]{7,20}$/.test(val.trim())
        ? ''
        : 'Please enter a valid phone number or leave this field blank.',
    subject: (val) => (val.trim() ? '' : 'Please choose an inquiry topic.'),
    message: (val) =>
      val.trim().length >= 12
        ? ''
        : 'Please include at least 12 characters describing your inquiry.',
  };

  const validateField = (input) => {
    const rule = validators[input.name];
    if (!rule) return true;
    const msg = rule(input.value);
    const errEl = form.querySelector(`[data-error-for="${input.id}"]`);

    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = msg;
      return false;
    }

    input.removeAttribute('aria-invalid');
    if (errEl) errEl.textContent = '';
    return true;
  };

  form.addEventListener('blur', (e) => {
    if (e.target.matches('input, select, textarea')) {
      validateField(e.target);
    }
  }, true);

  form.addEventListener('input', (e) => {
    if (e.target.matches('[aria-invalid="true"]')) {
      validateField(e.target);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = Array.from(form.querySelectorAll('input, select, textarea'));
    let firstInvalid = null;
    let allValid = true;

    fields.forEach((field) => {
      const ok = validateField(field);
      if (!ok) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!allValid) {
      firstInvalid?.focus();
      return;
    }

    form.setAttribute('hidden', '');
    successBox?.removeAttribute('hidden');
    showToast('Demonstration form validated successfully.');
  });

  resetDemoBtn?.addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field__error').forEach((el) => (el.textContent = ''));
    successBox?.setAttribute('hidden', '');
    form.removeAttribute('hidden');
  });
}
