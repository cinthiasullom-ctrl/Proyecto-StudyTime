const initUserSync = () => {
  const isLoginPage = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('studytime.html') || window.location.pathname.endsWith('/');
  const userJson = localStorage.getItem('studytime_user');
  
  if (!userJson) {
    if (!isLoginPage) {
      window.location.href = 'index.html';
    }
    return;
  }

  const user = JSON.parse(userJson);

  // ─── Theme injection ───────────────────────────────────────────────────
  const applyTheme = () => {
    const isDark = localStorage.getItem('studytime_dark_mode') === 'true';
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  };

  // Inject dark-theme.css dynamically so we don't have to edit all HTML files
  const themeLink = document.createElement('link');
  themeLink.rel = 'stylesheet';
  themeLink.href = 'dark-theme.css';
  document.head.appendChild(themeLink);

  applyTheme();

  // If we are on the login page but already logged in, redirect to dashboard
  if (isLoginPage) {
    window.location.href = 'studytime-dashboard.html';
    return;
  }

  // Update elements in the DOM if they exist
  
  // Dashboard greeting
  const greetingName = document.getElementById('user-greeting-name');
  if (greetingName) {
    const firstName = user.name.split(' ')[0];
    greetingName.textContent = firstName;
  }

  // Profile display info
  const profileName = document.getElementById('display-name');
  if (profileName) profileName.textContent = user.name;
  
  const profileEmail = document.getElementById('display-email');
  if (profileEmail) profileEmail.textContent = user.email;

  const profileDni = document.getElementById('display-dni');
  if (profileDni) profileDni.textContent = user.dni || 'No especificado';
  
  const profileSede = document.getElementById('display-sede');
  if (profileSede) profileSede.textContent = user.sede || 'No especificada';
  
  const profilePrograma = document.getElementById('display-programa');
  if (profilePrograma) profilePrograma.textContent = user.programa || 'No especificado';

  // Avatar photos
  const avatars = document.querySelectorAll('.avatar, .avatar-sync');
  avatars.forEach(avatar => {
    if (user.photo) {
      avatar.style.backgroundImage = `url(${user.photo})`;
      avatar.style.backgroundSize = 'cover';
      avatar.style.backgroundPosition = 'center';
      avatar.innerHTML = '';
    }
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUserSync);
} else {
  initUserSync();
}

// ─── Cross-tab synchronization ───────────────────────────────────────────────
// The 'storage' event fires ONLY in tabs OTHER than the one that wrote the key.
// When StudyTimeDB.dispatch() writes 'studytime_sync_signal', all other open
// tabs receive this event and re-render their content via 'studytime:refresh'.
window.addEventListener('storage', (e) => {
  if (e.key === 'studytime_sync_signal') {
    const payload = e.newValue ? JSON.parse(e.newValue) : {};
    
    // Si la señal es específicamente de cambio de tema, lo aplicamos en tiempo real
    if (payload.type === 'theme') {
      const isDark = localStorage.getItem('studytime_dark_mode') === 'true';
      if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
    }

    document.dispatchEvent(new CustomEvent('studytime:refresh', {
      detail: payload
    }));
  }
});

