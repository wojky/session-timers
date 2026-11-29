window.sessionTimerInstallPrompt = null;
window.sessionTimerInstallFlowFinished = false;

window.addEventListener('beforeinstallprompt', (event) => {
  let dismissed = false;
  try {
    dismissed = localStorage.getItem('session-timer-hide-install-prompt') === 'true';
  } catch (error) {
    console.warn('Nie udało się odczytać ustawienia propozycji instalacji.', error);
  }
  if (dismissed || window.sessionTimerInstallFlowFinished || window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) return;

  event.preventDefault();
  window.sessionTimerInstallPrompt = event;
  window.dispatchEvent(new Event('session-timer-install-available'));
});
