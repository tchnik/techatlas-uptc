'use strict';
    // Snippet 1: barra de progreso; encapsulación IIFE, sin variables globales.
    (()=>{const bar=document.querySelector('.ta-progress');if(!bar)return;const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'};window.addEventListener('scroll',update,{passive:true});update()})();
    // Snippet 2: pestañas con selección accesible.
    (()=>{const tabs=[...document.querySelectorAll('.ta-tabs [role="tab"]')];if(!tabs.length)return;const select=(id)=>{tabs.forEach(t=>{const active=t.dataset.tab===id;t.setAttribute('aria-selected',String(active));t.tabIndex=active?0:-1;document.getElementById('ta-panel-'+t.dataset.tab).hidden=!active})};tabs.forEach(t=>{t.addEventListener('click',()=>select(t.dataset.tab));t.addEventListener('keydown',e=>{if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;e.preventDefault();const next=(tabs.indexOf(t)+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;select(tabs[next].dataset.tab);tabs[next].focus()})})})();
    // Snippet 3: FAQ accesible y exclusiva (solo una pregunta abierta), IIFE.
    (()=>{const list=[...document.querySelectorAll('.ta-faq details')];list.forEach(item=>item.addEventListener('toggle',()=>{if(item.open)list.forEach(other=>{if(other!==item)other.open=false})}))})();
    // Snippet 4: persistencia, validación y envío a Formspree.
    (() => {
      const prefix = 'ta_u3_';
      const keys = ['nombre', 'email', 'interes', 'mensaje'];
      const form = document.getElementById('ta-form');
      const thanks = document.getElementById('ta-thanks');
      const title = document.getElementById('ta-thanks-title');
      const message = document.getElementById('ta-thanks-message');
      const status = document.getElementById('ta-status');
      const send = document.getElementById('ta-send');
      const clear = document.getElementById('ta-clear');
      const consent = document.getElementById('ta-consent');
      const again = document.getElementById('ta-new-request');
      const endpoint = form.action;
      let busy = false, storageAvailable = true;
      const get = k => { try { return localStorage.getItem(prefix + k); } catch { storageAvailable = false; return null; } };
      const set = (k,v) => { try { localStorage.setItem(prefix + k,v); } catch { storageAvailable = false; } };
      const remove = k => { try { localStorage.removeItem(prefix + k); } catch { storageAvailable = false; } };
      const field = k => form.elements.namedItem(k);
      const notice = (text, ok = false) => {
        status.textContent = text; status.hidden = false;
        status.style.background = ok ? '#e6f4e8' : '#fff0d5';
        status.style.color = ok ? '#19603b' : '#5d3e08';
      };
      const save = () => keys.forEach(k => set(k, field(k).value));
      const erase = () => [...keys,'consentimiento','converted','converted_name'].forEach(remove);
      const showThanks = (focus = false) => {
        form.hidden = true; thanks.hidden = false;
        message.textContent = 'Formspree confirmó la recepción de tu solicitud. Gracias por tu interés en TechAtlas.';
        if (focus) title.focus();
      };
      const reset = () => {
        if (busy) return;
        erase(); form.reset(); thanks.hidden = true; form.hidden = false; status.hidden = true;
        field('nombre').focus();
      };
      // No restaurar consentimiento: se solicita una autorización nueva por cada envío.
      keys.forEach(k => {
        const v = get(k);
        if (v !== null) field(k).value = v;
        field(k).addEventListener('input', save);
        field(k).addEventListener('change', save);
      });
      consent.checked = false;
      remove('consentimiento'); remove('converted_name');
      if (get('converted') === 'yes') showThanks();
      clear.addEventListener('click', () => {
        if (busy) return;
        storageAvailable = true; reset();
        notice(storageAvailable ? 'Datos guardados eliminados de este navegador.' : 'No se pudo acceder al almacenamiento local.', storageAvailable);
      });
      again.addEventListener('click', reset);
      form.addEventListener('submit', async e => {
        e.preventDefault(); if (busy) return;
        keys.forEach(k => { field(k).value = field(k).value.trim(); });
        save();
        if (!form.reportValidity()) { notice('Revisa los campos requeridos y autoriza el envío.'); return; }
        if (!navigator.onLine) { notice('Sin conexión. Recupera el acceso a Internet e inténtalo nuevamente.'); return; }
        const payload = new FormData(form);
        busy = true; send.disabled = true; clear.disabled = true;
        send.textContent = 'Enviando…'; form.setAttribute('aria-busy','true');
        const controls = [...form.querySelectorAll('input,select')];
        controls.forEach(el => { el.disabled = true; });
        notice('Enviando solicitud a Formspree…');
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);
        try {
          const response = await fetch(endpoint, {
            method: 'POST', headers: { Accept: 'application/json' },
            body: payload, signal: controller.signal
          });
          if (!response.ok) {
            if (response.status === 429) throw new Error('Límite de solicitudes alcanzado. Inténtalo más tarde.');
            if (response.status === 403 || response.status === 404) throw new Error('Formspree rechazó el acceso. Verifica que el formulario esté activo y autorizado.');
            if (response.status === 422 || response.status === 400) throw new Error('Formspree no aceptó los datos. Revisa el formulario.');
            throw new Error('El servicio respondió con HTTP ' + response.status + '.');
          }
          const result = await response.json();
          if (result.ok === false || (Array.isArray(result.errors) && result.errors.length)) throw new Error('El servicio no confirmó la recepción.');
          erase(); set('converted','yes'); form.reset(); status.hidden = true;
          showThanks(true);
        } catch (error) {
          const detail = error.name === 'AbortError' || error instanceof TypeError
            ? 'No se pudo confirmar la recepción. Antes de reintentar, comprueba si el mensaje llegó.'
            : error.message;
          notice(detail + (storageAvailable ? ' El borrador permanece guardado.' : ' Los datos permanecen en el formulario.'));
        } finally {
          clearTimeout(timeout); busy = false; send.disabled = false; clear.disabled = false;
          controls.forEach(el => { el.disabled = false; });
          send.textContent = 'Enviar solicitud'; form.removeAttribute('aria-busy');
        }
      });
    })();
