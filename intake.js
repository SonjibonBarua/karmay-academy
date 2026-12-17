const intake = document.querySelector('.request-form');
const submit = intake.querySelector('button[type=submit]');
const feedback = intake.querySelector('.feedback');

intake.addEventListener('submit', event => {
  if (submit.disabled || intake.querySelector('#company').value) {
    event.preventDefault();
    return;
  }
  for (const field of intake.querySelectorAll('input[required]:not([type=checkbox]), textarea[required]')) {
    if (!field.value.trim()) {
      event.preventDefault();
      field.focus();
      feedback.textContent = 'Please fill in the required fields.';
      return;
    }
  }
  submit.disabled = true;
  feedback.textContent = 'Sending your request to KARMAY Academy…';
});

window.addEventListener('pageshow', () => {
  submit.disabled = false;
  feedback.textContent = '';
});
