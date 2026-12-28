const form = document.querySelector('#login-form');
const status = form.querySelector('[role="status"]');
const button = form.querySelector('button[type="submit"]');
const password = document.querySelector('#login-password');
const toggle = form.querySelector('.password-toggle');

toggle.addEventListener('click', () => {
  const show = password.type === 'password';
  password.type = show ? 'text' : 'password';
  toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  toggle.classList.toggle('is-visible', show);
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  button.disabled = true;
  status.textContent = 'Signing in…';
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    window.location.reload();
  } catch (error) {
    status.textContent = error.message;
    button.disabled = false;
  }
});
