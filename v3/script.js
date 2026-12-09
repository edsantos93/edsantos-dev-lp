'use strict';
(() => {
  const phone = '+5521998114028';
  const form = document.querySelector('#quote-form');
  const status = document.querySelector('#form-status');
  const bar = document.querySelector('#mobile-contact');
  const contactSection = document.querySelector('#orcamento');
  const heroActions = document.querySelector('#hero-actions');
  // Intent events only. No personal data, tracking script or received-lead claim.
  function track(event, metadata = {}) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, page_variant: 'v3', ...metadata });
  }
  const defaultMessage = 'Olá, Ed! Quero conversar sobre um site ou landing page para minha empresa nos EUA.';
  function smsUrl(message) {
    // iOS uses &body after the recipient; Android and other clients use ?body.
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return `sms:${phone}${ios ? '&' : '?'}body=${encodeURIComponent(message)}`;
  }
  document.querySelectorAll('[data-contact="sms"]').forEach(link => { link.href = smsUrl(defaultMessage); });
  document.querySelectorAll('[data-contact]').forEach(link => link.addEventListener('click', () => {
    track('contact_intent', { channel: link.dataset.contact, placement: link.dataset.placement });
  }));
  document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
    const radio = [...form.elements.service].find(input => input.value === link.dataset.service);
    if (radio) radio.checked = true;
    track('service_selected', { service: link.dataset.service });
  }));
  const nameField = document.querySelector('#name');
  nameField.addEventListener('input', () => nameField.setCustomValidity(''));
  form.addEventListener('submit', event => {
    event.preventDefault();
    nameField.setCustomValidity(nameField.value.trim() ? '' : 'Informe seu nome.');
    if (!form.reportValidity()) return;
    const channel = event.submitter?.value === 'sms' ? 'sms' : 'whatsapp';
    const data = new FormData(form);
    const message = [
      'Olá, Ed! Quero um orçamento para minha empresa nos EUA.',
      '',
      `Nome: ${String(data.get('name')).trim()}`,
      `Preciso de: ${data.get('service')}`,
      data.get('details')?.trim() ? `Sobre a empresa: ${data.get('details').trim()}` : '',
      data.get('email')?.trim() ? `E-mail: ${data.get('email').trim()}` : ''
    ].filter((line, index) => line || index === 1).join('\n');
    const url = channel === 'sms' ? smsUrl(message) : `https://wa.me/5521998114028?text=${encodeURIComponent(message)}`;
    status.hidden = false;
    status.replaceChildren();
    const heading = document.createElement('strong');
    heading.textContent = 'Mensagem preparada. Falta confirmar o envio.';
    const explanation = document.createElement('p');
    explanation.textContent = `Revise e envie no ${channel === 'sms' ? 'seu aplicativo de SMS' : 'WhatsApp'}. Se o aplicativo não abriu, `;
    const fallback = document.createElement('a');
    fallback.href = url;
    fallback.textContent = 'abra sua mensagem aqui';
    if (channel === 'whatsapp') { fallback.target = '_blank'; fallback.rel = 'noopener noreferrer'; }
    explanation.append(fallback, document.createTextNode('.'));
    status.append(heading, explanation);
    track('quote_prepared', { channel, service: data.get('service') });
    if (channel === 'sms') window.location.href = url;
    else window.open(url, '_blank', 'noopener,noreferrer');
  });
  document.querySelector('#year').textContent = new Date().getFullYear();
  // Keep contact options available, but do not cover the form or the keyboard.
  let heroVisible = true;
  let formVisible = false;
  function updateBar() {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
    bar.hidden = heroVisible || formVisible || typing;
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === heroActions) heroVisible = entry.isIntersecting;
        if (entry.target === contactSection) formVisible = entry.isIntersecting;
      }
      updateBar();
    }, { rootMargin: '0px 0px 0px 0px', threshold: 0 });
    observer.observe(heroActions);
    observer.observe(contactSection);
  } else { heroVisible = false; updateBar(); }
  document.addEventListener('focusin', updateBar);
  document.addEventListener('focusout', () => requestAnimationFrame(updateBar));
})();
