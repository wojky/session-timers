import { setTheme } from './theme.js';

const STORAGE_KEY = 'session-timer-skip-educator-question';
const INSTALL_STORAGE_KEY = 'session-timer-hide-install-prompt';
const dialog = document.getElementById('start-dialog');
const skipQuestion = document.getElementById('start-skip-question');
const installDialog = document.getElementById('install-dialog');
const installInstructions = document.getElementById('install-instructions');
const installAction = document.getElementById('install-action');
const installError = document.getElementById('install-error');
const skipInstall = document.getElementById('install-skip-question');

const isStandalone = window.matchMedia('(display-mode: standalone)').matches
  || window.matchMedia('(display-mode: fullscreen)').matches
  || navigator.standalone === true;
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isChromium = /Chrome|Chromium/.test(navigator.userAgent)
  && !/Edg|OPR|SamsungBrowser/.test(navigator.userAgent);

function finishInstallQuestion() {
  if (skipInstall.checked) {
    try {
      localStorage.setItem(INSTALL_STORAGE_KEY, 'true');
    } catch (error) {
      console.warn('Nie udało się zapisać ustawienia propozycji instalacji.', error);
      alert('Nie udało się zapamiętać ustawienia. Propozycja może pojawić się ponownie.');
    }
  }
  window.sessionTimerInstallFlowFinished = true;
  window.sessionTimerInstallPrompt = null;
  installDialog.close();
  showEducatorQuestion();
}

function updateInstallAction() {
  if (!isIOS && window.sessionTimerInstallPrompt) {
    installInstructions.textContent = 'Wybierz „Zainstaluj”, a następnie potwierdź instalację w oknie przeglądarki.';
    installAction.textContent = 'Zainstaluj';
  } else if (isIOS) {
    installInstructions.textContent = 'W Safari stuknij Udostępnij (kwadrat ze strzałką), wybierz „Dodaj do ekranu początkowego”, a potem „Dodaj”. Jeśli używasz innej przeglądarki, otwórz tę stronę w Safari.';
    installAction.textContent = 'Rozumiem';
  } else {
    installInstructions.textContent = 'Otwórz menu Chrome (⋮) i wybierz „Zainstaluj aplikację” lub „Dodaj do ekranu głównego”, a następnie potwierdź. Dostępność opcji zależy od przeglądarki.';
    installAction.textContent = 'Rozumiem';
  }
}

function showEducatorQuestion() {
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'true') return;
  } catch (error) {
    console.warn('Nie udało się odczytać ustawienia pytania startowego.', error);
  }

  dialog.showModal();
}

dialog.addEventListener('cancel', (event) => event.preventDefault());
dialog.addEventListener('click', (event) => {
  const button = event.target.closest('[data-start-theme]');
  if (!button) return;

  setTheme(button.dataset.startTheme);

  if (skipQuestion.checked) {
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch (error) {
      console.warn('Nie udało się zapisać ustawienia pytania startowego.', error);
      alert('Nie udało się zapamiętać ustawienia. Pytanie pojawi się ponownie przy następnym uruchomieniu.');
    }
  }

  dialog.close();
});

installDialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  finishInstallQuestion();
});
document.getElementById('install-later').addEventListener('click', finishInstallQuestion);
installAction.addEventListener('click', async () => {
  const prompt = window.sessionTimerInstallPrompt;
  if (isIOS || !prompt) {
    finishInstallQuestion();
    return;
  }

  installAction.disabled = true;
  try {
    await prompt.prompt();
    await prompt.userChoice;
    finishInstallQuestion();
  } catch (error) {
    console.error('Nie udało się otworzyć okna instalacji.', error);
    window.sessionTimerInstallPrompt = null;
    updateInstallAction();
    installError.textContent = 'Nie udało się otworzyć okna instalacji. Skorzystaj z menu przeglądarki lub wybierz „Nie teraz”.';
    installError.classList.remove('hidden');
  } finally {
    installAction.disabled = false;
  }
});
window.addEventListener('session-timer-install-available', updateInstallAction);

let hideInstallQuestion = false;
try {
  hideInstallQuestion = localStorage.getItem(INSTALL_STORAGE_KEY) === 'true';
} catch (error) {
  console.warn('Nie udało się odczytać ustawienia propozycji instalacji.', error);
}
if (!window.sessionTimerSplashFinished) {
  console.error('Nie udało się uruchomić ekranu powitalnego.');
}
await window.sessionTimerSplashFinished;

if (!isStandalone && !hideInstallQuestion && (isIOS || isChromium)) {
  updateInstallAction();
  installDialog.showModal();
} else {
  window.sessionTimerInstallFlowFinished = true;
  showEducatorQuestion();
}
