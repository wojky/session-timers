const THEMES = [
  { id: 'pzpn', name: 'PZPN', stylesheet: 'pzpn_theme.css', logo: 'logo_st_pzpn.png' },
  { id: 'dark', name: 'Ciemny', stylesheet: 'main_theme.css', logo: null },
];
const STORAGE_KEY = 'session-timer-theme';

const themeStylesheet = document.getElementById('theme-stylesheet');
const changeThemeButton = document.getElementById('btn-change-theme');
const themeName = document.getElementById('theme-name');
const partnerLogo = document.getElementById('theme-partner');
const partnerLogoImage = document.getElementById('theme-partner-logo');

function getThemeIndex(stylesheet) {
  return THEMES.findIndex((theme) => theme.stylesheet === stylesheet);
}

function applyTheme(index) {
  const theme = THEMES[index];
  const nextTheme = THEMES[(index + 1) % THEMES.length];

  themeStylesheet.setAttribute('href', theme.stylesheet);
  document.documentElement.dataset.theme = theme.id;
  themeName.textContent = theme.name;
  partnerLogo.hidden = !theme.logo;
  partnerLogo.classList.toggle('hidden', !theme.logo);
  if (theme.logo) partnerLogoImage.src = theme.logo;
  changeThemeButton.title = `Zmień motyw. Aktualny: ${theme.name}; następny: ${nextTheme.name}`;
  changeThemeButton.setAttribute(
    'aria-label',
    `Zmień motyw. Aktualny: ${theme.name}; następny: ${nextTheme.name}`,
  );

  try {
    localStorage.setItem(STORAGE_KEY, theme.stylesheet);
  } catch (error) {
    console.warn('Nie udało się zapisać wybranego motywu.', error);
  }
}

export function setTheme(id) {
  const index = THEMES.findIndex((theme) => theme.id === id);
  if (index === -1) throw new Error(`Nieznany motyw: ${id}`);
  activeThemeIndex = index;
  applyTheme(activeThemeIndex);
}

let activeThemeIndex = getThemeIndex(themeStylesheet.getAttribute('href'));
try {
  const savedThemeIndex = getThemeIndex(localStorage.getItem(STORAGE_KEY));
  if (savedThemeIndex !== -1) activeThemeIndex = savedThemeIndex;
} catch (error) {
  console.warn('Nie udało się odczytać zapisanego motywu.', error);
}
if (activeThemeIndex === -1) activeThemeIndex = 0;
applyTheme(activeThemeIndex);

changeThemeButton.addEventListener('click', () => {
  activeThemeIndex = (activeThemeIndex + 1) % THEMES.length;
  applyTheme(activeThemeIndex);
});
