import { setTheme } from './theme.js';

const STORAGE_KEY = 'session-timer-skip-educator-question';
const dialog = document.getElementById('start-dialog');
const skipQuestion = document.getElementById('start-skip-question');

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

showEducatorQuestion();
