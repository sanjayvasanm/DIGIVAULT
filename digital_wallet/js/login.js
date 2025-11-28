// Simple client-side login (demo only)
function redirectIfAuthenticated() {
  try {
    if (localStorage.getItem('digivault_auth') === 'true') {
      window.location.href = 'index.html';
    }
  } catch {}
}

redirectIfAuthenticated();

const form = document.getElementById('loginForm');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    if (!email || !password) return;
    // In a real app, authenticate against backend
    try {
      localStorage.setItem('digivault_auth', 'true');
      localStorage.setItem('digivault_user', JSON.stringify({ name: 'John Doe', email }));
    } catch {}
    window.location.href = 'index.html';
  });
}
