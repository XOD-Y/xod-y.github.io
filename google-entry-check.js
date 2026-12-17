(() => {
  'use strict';
  const expectedOrigin = 'https://xod-y.github.io';
  const button = document.getElementById('check');
  const status = document.getElementById('status');
  const stop = (message) => { status.textContent = message; };
  if (location.origin !== expectedOrigin) {
    button.disabled = true;
    stop('Откройте проверку на точном адресе XOD‑Y. Вход не запускался.');
    return;
  }
  let active = false;
  const done = (message) => { active = false; button.disabled = false; stop(message); };
  button.addEventListener('click', () => {
    if (active) return;
    if (!window.google?.accounts?.oauth2?.initTokenClient) {
      stop('Служба входа Google не загрузилась. Вход не запускался.');
      return;
    }
    active = true;
    button.disabled = true;
    stop('В окне Google выберите только отдельный тестовый аккаунт.');
    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: '197099319918-p0hffvblh2isdd37ncc8m97pfjesqbko.apps.googleusercontent.com',
        scope: 'openid',
        include_granted_scopes: false,
        callback: (result) => {
          if (!active) return;
          if (!result || result.error || typeof result.access_token !== 'string' || !result.access_token) {
            done('GOOGLE_ENTRY_NOT_CONFIRMED');
            return;
          }
          const scopes = String(result.scope || '').trim().split(/\s+/).filter(Boolean);
          done(scopes.length === 1 && scopes[0] === 'openid' ? 'GOOGLE_ENTRY_OK · Диск не подключался' : 'UNEXPECTED_SCOPE · ничего не читали и не записывали');
        },
        error_callback: () => { if (active) done('GOOGLE_POPUP_NOT_COMPLETED'); },
      });
      client.requestAccessToken({prompt: 'select_account'});
    } catch {
      if (active) done('GOOGLE_ENTRY_NOT_CONFIRMED');
    }
  });
})();
