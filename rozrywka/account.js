// The guest profile is never automatically assigned to a LUMINA account.
window.ccPlayAccount = async function (en) {
  const panel = document.querySelector('#playAccount');
  const action = panel.querySelector('button');
  const message = panel.querySelector('output');
  const text = (pl, english) => en ? english : pl;
  const mode = 'ccplay.accountMode';
  const guest = 'ccplay.v1';
  const enter = enabled => {
    try {
      if (enabled) sessionStorage.setItem(mode, '1');
      else sessionStorage.removeItem(mode);
      location.reload();
    } catch { message.textContent = text('Włącz pamięć przeglądarki.', 'Enable browser storage.'); }
  };
  let api;
  function failed() {
    action.disabled = false;
    message.textContent = text('Nie udało się połączyć. Możesz grać jako gość.', 'Could not connect. Guest play is still available.');
  }
  async function connect() {
    api = await import('/lumina-db.js');
    await api.waitForAuthReady(4000);
    return api.getFirebaseAuthUser();
  }
  action.onclick = async () => {
    action.disabled = true;
    try {
      if (!api) {
        const user = await connect();
        action.textContent = user ? text('Graj z kontem LUMINA', 'Play with LUMINA') : text('Zaloguj przez Google', 'Sign in with Google');
        message.textContent = text('Osobny wynik na tym urządzeniu. Wynik gościa zostanie zachowany.', 'Separate progress on this device. Guest progress will be kept.');
        return;
      }
      if (!api.getFirebaseAuthUser()) {
        const result = await api.loginWithGoogle();
        if (result?.isRedirecting) {sessionStorage.setItem(mode,'1');return;}
      }
      if (api.getFirebaseAuthUser()) enter(true);
      else failed();
    } catch { failed(); }
    finally { action.disabled = false; }
  };
  try { if (!sessionStorage.getItem(mode)) return guest; } catch { return guest; }
  action.disabled = true;
  try {
    const user = await Promise.race([connect(),new Promise((_,reject)=>setTimeout(reject,6500))]);
    if (!user?.uid) throw Error('unavailable');
    const uid = user.uid;
    const profile = document.createElement('a');
    profile.href = '/lumina';
    profile.textContent = 'LUMINA';
    panel.prepend(profile);
    message.textContent = text('Osobny wynik na tym urządzeniu.', 'Personal progress on this device.');
    action.textContent = text('Wyloguj z LUMINY', 'Sign out of LUMINA');
    action.onclick = async () => {
      action.disabled = true;
      try {
        await api.logoutUser();
        if (api.getFirebaseAuthUser()) throw Error('signout');
        enter(false);
      } catch {
        message.textContent = text('Nie udało się wylogować.', 'Sign out failed.');
        action.disabled = false;
      }
    };
    api.onAuthChange(() => {
      if (api.getFirebaseAuthUser()?.uid !== uid) enter(false);
    });
    action.disabled = false;
    return guest + '.user.' + uid;
  } catch {
    try { sessionStorage.removeItem(mode); } catch {}
    failed();
    return guest;
  }
};
