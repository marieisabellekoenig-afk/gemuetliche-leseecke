const formular = document.querySelector('#anmeldung');
const email = document.querySelector('#email');
const meldung = document.querySelector('#meldung');

formular.addEventListener('submit', function (event) {
  event.preventDefault();

  if (!email.value.includes('@')) {
    meldung.textContent = 'Eingabe ungültig.';
    meldung.className = 'fehler';
    return;
  }

  meldung.textContent = 'Die Demo-Anmeldung wurde akzeptiert. Es wurden keine Daten versendet.';
  meldung.className = 'erfolg';
});
