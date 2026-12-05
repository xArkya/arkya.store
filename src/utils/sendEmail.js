// Endpoint aleatorio de FormSubmit registrado para arkya.store@gmail.com
// (los envíos llegan a esa casilla con Reply-To = mail del cliente)
const FORMSUBMIT_AJAX_URL = 'https://formsubmit.co/ajax/2c100639e0df126d96c106132334aeda';

// Envía un mensaje al mail de la tienda vía FormSubmit, sin backend propio.
export const sendEmailToStore = async ({ from, subject, message }) => {
  try {
    const res = await fetch(FORMSUBMIT_AJAX_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email: from,
        _subject: subject,
        _template: 'table',
        _captcha: 'false',
        _honey: '',
        Mensaje: message,
      }),
    });
    const data = await res.json().catch(() => ({}));
    return res.ok && String(data.success) === 'true';
  } catch {
    return false;
  }
};
