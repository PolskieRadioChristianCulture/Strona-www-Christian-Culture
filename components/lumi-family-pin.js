// Uses the existing Google session; never stores a PIN or a local unlock flag.
export function createFamilyPinGate({call,document:doc,now=Date.now}) {
 return async function unlockRoom(roomId,{element,status,signal}){
  const state=await call({action:'status',roomId});
  if(signal.aborted)throw new DOMException('Aborted','AbortError');
  if(state.unlocked&&state.expiresAt>now())return state;
  if(state.setupRequired&&!state.canSetup)throw Object.assign(Error('family/pin-not-configured'),{code:'family/pin-not-configured'});
  const setup=state.setupRequired===true;
  status.textContent=setup?'Ustaw 4-cyfrowy PIN pokoju rodzinnego.':'Wpisz 4-cyfrowy PIN pokoju rodzinnego.';
  const form=doc.createElement('form'),label=doc.createElement('label'),input=doc.createElement('input'),button=doc.createElement('button');
  label.textContent=setup?'Nowy PIN (4 cyfry)':'PIN (4 cyfry)';
  input.type='password';input.inputMode='numeric';input.pattern='[0-9]{4}';input.minLength=4;input.maxLength=4;input.required=true;input.autocomplete='off';input.setAttribute('aria-label',label.textContent);
  button.type='submit';button.textContent=setup?'Ustaw PIN i otwórz':'Otwórz pokój';button.style.minHeight='44px';input.style.minHeight='44px';
  label.append(input);form.append(label);
  let confirmation;
  if(setup){const l=doc.createElement('label');l.textContent='Powtórz PIN';confirmation=input.cloneNode();confirmation.setAttribute('aria-label','Powtórz PIN');l.append(confirmation);form.append(l);}
  form.append(button);element.replaceChildren(form);input.focus();
  return new Promise((resolve,reject)=>{
   const abort=()=>{input.value='';if(confirmation)confirmation.value='';form.remove();reject(new DOMException('Aborted','AbortError'));};
   signal.addEventListener('abort',abort,{once:true});
   form.onsubmit=async e=>{e.preventDefault();if(button.disabled||!/^[0-9]{4}$/.test(input.value))return;
    if(confirmation&&confirmation.value!==input.value){status.textContent='PIN-y muszą być jednakowe.';return;}
    button.disabled=true;const pin=input.value;input.value='';if(confirmation)confirmation.value='';
    try{const result=await call({action:setup?'setup':'unlock',roomId,pin});if(signal.aborted)return;
     if(!result.unlocked||!(result.expiresAt>now()))throw Error('unconfirmed');
     signal.removeEventListener('abort',abort);form.remove();status.textContent='';resolve(result);
    }catch(error){if(signal.aborted)return;const code=String(error.code||'');status.textContent=code.includes('resource-exhausted')?'Za dużo prób. Spróbuj ponownie za 30 minut.':code.includes('permission-denied')?'Nieprawidłowy PIN lub brak dostępu do pokoju.':'Nie potwierdzono PIN-u. Pokój pozostaje zamknięty.';button.disabled=false;input.focus();}
   };
  });
 };
}
