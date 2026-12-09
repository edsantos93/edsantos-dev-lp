'use strict';
const form = document.querySelector('#quote-form');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const name = String(data.get('name') || '').trim();
  if (!name) {
    document.querySelector('#name').setCustomValidity('Informe seu nome.');
    form.reportValidity();
    return;
  }
  const message = `Olá, Ed! Quero um orçamento para um site ou landing page.\n\nNome: ${name}\nE-mail: ${String(data.get('email')).trim()}\nPreciso de: ${data.get('service')}\nSobre meu negócio: ${String(data.get('details') || '').trim() || 'Vou explicar na conversa.'}`;
  const url = `https://wa.me/5521998114028?text=${encodeURIComponent(message)}`;
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  const status = document.querySelector('#form-status');
  status.replaceChildren(document.createTextNode('Seu pedido está preparado. Revise e envie a mensagem no WhatsApp. Se a nova janela não abriu, '));
  const fallback = document.createElement('a');
  fallback.href = url;
  fallback.textContent = 'abra sua mensagem aqui';
  fallback.target = '_blank';
  fallback.rel = 'noopener';
  status.append(fallback, document.createTextNode('.'));
});
document.querySelector('#name').addEventListener('input', event => event.target.setCustomValidity(''));
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('#service').value = link.dataset.service;
}));
document.querySelector('#year').textContent = new Date().getFullYear();
const dialog = document.querySelector('#privacy-dialog');
document.querySelector('#privacy-open').addEventListener('click', () => dialog.showModal());
document.querySelector('#privacy-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const r=dialog.getBoundingClientRect(); if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close(); } });
