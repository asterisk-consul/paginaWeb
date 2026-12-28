import { trackConfirmedLead } from './analytics';

export function bindCommercialForm(form: HTMLFormElement) {
  if (form.dataset.bound === 'true') return;
  form.dataset.bound = 'true';
  let pending = false;
  let confirmed = false;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (pending || confirmed || !form.reportValidity()) return;
    pending = true;
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    const status = form.parentElement?.querySelector<HTMLElement>('[data-form-status]');
    if (button) button.disabled = true;
    if (status) status.textContent = 'Enviando consulta…';
    const token = crypto.randomUUID();
    try {
      const response = await fetch('https://formsubmit.co/ajax/asterisk.consul@gmail.com', {
        method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' },
      });
      const result = await response.json();
      if (!response.ok || (result.success !== true && result.success !== 'true')) throw new Error('Unconfirmed submission');
      confirmed = true;
      trackConfirmedLead(token);
      if (status) status.textContent = 'Recibimos tu consulta. Gracias por contactarnos.';
      form.reset();
    } catch {
      if (status) status.textContent = 'No pudimos confirmar el envío. Intentá nuevamente.';
    } finally {
      pending = false;
      if (button) button.disabled = confirmed;
    }
  });
}
