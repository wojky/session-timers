const splashScreen = document.getElementById('splash-screen');

document.documentElement.classList.add('splash-active');
splashScreen.hidden = false;

window.sessionTimerSplashFinished = new Promise((resolve) => {
  setTimeout(() => {
    splashScreen.hidden = true;
    document.documentElement.classList.remove('splash-active');
    resolve();
  }, 4000);
});
