'use strict';

(function () {
  function normalizeEmail(value) {
    if (typeof value !== 'string') return null;
    const address = value.trim();
    if (address.length > 254) return null;

    const parts = address.split('@');
    if (parts.length !== 2) return null;
    const [local, domain] = parts;
    const atom = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+$/;
    if (local.length > 64 || !local.split('.').every(part => atom.test(part))) return null;

    const labels = domain.split('.');
    const domainLabel = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
    if (labels.length < 2 || !labels.every(label => domainLabel.test(label))) return null;
    if (!/^[A-Za-z]/.test(labels.at(-1))) return null;

    return address.toLowerCase();
  }

  if (typeof module === 'object' && module.exports) module.exports = normalizeEmail;
  else window.normalizeToeicEmail = normalizeEmail;
})();
