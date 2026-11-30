'use strict';
    // Snippet 1: barra de progreso; encapsulación IIFE, sin variables globales.
    (()=>{const bar=document.querySelector('.ta-progress');if(!bar)return;const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'};window.addEventListener('scroll',update,{passive:true});update()})();
    // Snippet 2: pestañas con selección accesible.
    (()=>{const tabs=[...document.querySelectorAll('.ta-tabs [role="tab"]')];if(!tabs.length)return;const select=(id)=>{tabs.forEach(t=>{const active=t.dataset.tab===id;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.getElementById('ta-panel-'+t.dataset.tab).hidden=!active})};tabs.forEach(t=>{t.addEventListener('click',()=>select(t.dataset.tab));t.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const next=(tabs.indexOf(t)+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;select(tabs[next].dataset.tab);tabs[next].focus()})})})();
    // Snippet 3: FAQ accesible y exclusiva (solo una pregunta abierta), IIFE.
    (()=>{const list=[...document.querySelectorAll('.ta-faq details')];list.forEach(item=>item.addEventListener('toggle',()=>{if(item.open)list.forEach(other=>{if(other!==item)other.open=false})}))})();
    // Snippet 4: conversión con validación, persistencia y envío POST externo.
    (()=>{
      // Configurar la URL auténtica de Formspree. No publicar una credencial o token secreto.
      const FORM_ENDPOINT='https://formspree.io/f/mbggpbjg';
      const PREFIX='ta_u3_';
      const keys=['nombre','email','interes','mensaje'];
      const form=document.getElementById('ta-form');
      const thanks=document.getElementById('ta-thanks');
      const status=document.getElementById('ta-status');
      const send=document.getElementById('ta-send');
      const consentimiento=document.getElementById('ta-consent');
      const safeGet=(key)=>{try{return localStorage.getItem(PREFIX+key)}catch{return null}};
      let storageAvailable=true;
      const safeSet=(key,value)=>{try{localStorage.setItem(PREFIX+key,value)}catch{storageAvailable=false}};
      const safeRemove=(key)=>{try{localStorage.removeItem(PREFIX+key)}catch{storageAvailable=false}};
      const notice=(message,ok=false)=>{status.hidden=false;status.textContent=message;status.style.background=ok?'#e6f4e8':'#fff0d5';status.style.color=ok?'#19603b':'#5d3e08'};
      const showThanks=(name=safeGet('converted_name')||'estudiante')=>{thanks.hidden=false;thanks.textContent=`Gracias, ${name}. Tu solicitud se registró correctamente.`;form.hidden=true};
      if(safeGet('converted')==='yes'){showThanks()}
      {
        keys.forEach(k=>{const field=form.elements.namedItem(k);if(field){field.value=safeGet(k)||'';field.addEventListener('input',()=>safeSet(k,field.value));field.addEventListener('change',()=>safeSet(k,field.value))}});
        consentimiento.checked=safeGet('consentimiento')==='yes';
        consentimiento.addEventListener('change',()=>safeSet('consentimiento',consentimiento.checked?'yes':'no'));
      }
      const clear=document.getElementById('ta-clear');
      clear.addEventListener('click',()=>{if(send.disabled)return;[...keys,'consentimiento','converted','converted_name'].forEach(safeRemove);form.reset();form.hidden=false;thanks.hidden=true;status.hidden=true;notice(storageAvailable?'Datos guardados eliminados de este navegador.':'No se pudo acceder al almacenamiento del navegador.',storageAvailable)});
      form.addEventListener('submit',async(e)=>{
        e.preventDefault();
        if(send.disabled)return;
        keys.forEach(k=>{const field=form.elements.namedItem(k);field.value=field.value.trim()});
        if(!form.reportValidity()){notice('Completa correctamente todos los campos y autoriza el envío.');return}
        if(!FORM_ENDPOINT.startsWith('https://formspree.io/f/')){notice('Envío no disponible: configura un endpoint válido de Formspree en el código.');return}
        if(!navigator.onLine){notice('Sin conexión. Reintenta cuando recuperes acceso a Internet.');return}
        send.disabled=true;clear.disabled=true;send.textContent='Enviando...';status.hidden=true;
        const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),15000);
        try{
          const payload=Object.fromEntries(keys.map(k=>[k,form.elements.namedItem(k).value.trim()]));
          payload.consentimiento=true;
          const resp=await fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload),signal:controller.signal});
          if(!resp.ok)throw new Error('HTTP '+resp.status);
          [...keys,'consentimiento'].forEach(safeRemove);
          safeSet('converted','yes');safeSet('converted_name',payload.nombre);
          form.reset();showThanks(payload.nombre);
        }catch(error){notice(storageAvailable?'No se pudo confirmar el envío. Revisa la conexión antes de reintentar; el borrador se conserva.':'No se pudo confirmar el envío. El borrador permanece en el formulario.')}
        finally{clearTimeout(timeout);send.disabled=false;clear.disabled=false;send.textContent='Enviar solicitud'}
      });
    })();
