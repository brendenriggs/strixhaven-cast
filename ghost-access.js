const form = document.querySelector('#ghost-access');
const input = document.querySelector('#ghost-password');
const feedback = document.querySelector('#ghost-access-status');
const button = form.querySelector('button');
const { salt, iterations, iv, data } = JSON.parse(document.querySelector('#ghost-data').textContent);

function decode(value) {
  return Uint8Array.from(atob(value), character => character.charCodeAt(0));
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (button.disabled) return;
  button.disabled = true;
  try {
    const password = new TextEncoder().encode(input.value.trim());
    const material = await crypto.subtle.importKey('raw', password, 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: decode(salt), iterations, hash: 'SHA-256' },
      material, { name: 'AES-GCM', length: 256 }, false, ['decrypt'],
    );
    const html = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(iv) }, key, decode(data));
    const cards = document.createElement('template');
    cards.innerHTML = new TextDecoder().decode(html);
    input.value = '';
    form.replaceWith(cards.content);
    const heading = document.querySelector('main h1');
    heading.tabIndex = -1;
    heading.focus();
  } catch {
    feedback.textContent = 'That password didn’t match.';
    input.focus();
    input.select();
  } finally {
    button.disabled = false;
  }
});
