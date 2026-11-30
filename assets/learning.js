'use strict';
// Preferencias y progreso: datos no sensibles, aislados por namespace.
(() => {
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('ta_learning_'+key))??fallback}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem('ta_learning_'+key,JSON.stringify(value))}catch{}};
  const button=document.getElementById('ta-theme');
  const theme=read('theme','light');
  const apply=(value)=>{const dark=value==='dark';document.documentElement.dataset.theme=dark?'dark':'light';button.textContent=dark?'Modo claro':'Modo oscuro';button.setAttribute('aria-pressed',String(dark))};
  apply(theme);
  button.addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';apply(next);write('theme',next)});
  const concepts=[
    ['algoritmo','programacion','Algoritmo','Secuencia finita de instrucciones para resolver un problema. Ejemplo: ordenar una lista de notas.'],
    ['variable','programacion','Variable','Nombre asociado a un valor que puede cambiar durante la ejecución de un programa.'],
    ['funcion','programacion','Función','Bloque reutilizable que recibe entradas y puede devolver un resultado.'],
    ['ip','redes','Dirección IP','Identificador lógico de una interfaz en una red IP.'],
    ['dns','redes','DNS','Sistema distribuido que resuelve nombres de dominio a registros como direcciones IP.'],
    ['https','redes','HTTPS','HTTP protegido mediante TLS para autenticar el servidor y cifrar el transporte.'],
    ['sql','datos','SQL','Lenguaje declarativo para consultar y modificar datos en bases relacionales.'],
    ['clave','datos','Clave primaria','Atributo o conjunto de atributos que identifica de forma única cada fila.'],
    ['nosql','datos','NoSQL','Familia de bases de datos no relacionales, por ejemplo, documentales o clave-valor.'],
    ['html','web','HTML semántico','Marcado que describe el significado y la estructura de un documento web.'],
    ['css','web','CSS responsive','Estilos que adaptan la presentación a distintas dimensiones y capacidades de pantalla.'],
    ['storage','web','localStorage','Almacenamiento de cadenas por origen en el navegador, persistente entre recargas y no apto para secretos.']
  ];
  const labels={programacion:'Programación',redes:'Redes',datos:'Datos',web:'Desarrollo web'};
  const asSet=key=>{const value=read(key,[]);return new Set(Array.isArray(value)?value.filter(id=>concepts.some(c=>c[0]===id)):[])};
  let saved=asSet('saved'), studied=asSet('studied');
  let best=Number(read('best',0));if(!Number.isFinite(best)||best<0||best>5)best=0;
  const $=id=>document.getElementById(id);
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
  const showProgress=()=>{$('ta-study-progress').max=concepts.length;$('ta-study-progress').value=studied.size;$('ta-study-label').textContent=studied.size+' de '+concepts.length+' conceptos estudiados';$('ta-best').textContent='Mejor cuestionario: '+best+'/5'};
  function render(){
    const term=normalize($('ta-search').value),cat=$('ta-category').value,only=$('ta-only-saved').checked;
    const result=concepts.filter(c=>(cat==='all'||c[1]===cat)&&(!only||saved.has(c[0]))&&normalize(c.slice(2).join(' ')+' '+labels[c[1]]).includes(term));
    const grid=$('ta-library');grid.replaceChildren();
    $('ta-library-count').textContent=result.length+' conceptos encontrados';
    for(const [id,category,title,description] of result){
      const card=el('article','ta-card ta-library-card');card.append(el('small','ta-muted',labels[category]),el('h3','',title),el('p','',description));
      const actions=el('div','ta-actions');
      const toggle=(set,key,on,off)=>{const b=el('button','ta-button ta-button-secondary',set.has(id)?on:off);b.type='button';b.setAttribute('aria-pressed',String(set.has(id)));b.addEventListener('click',()=>{set.has(id)?set.delete(id):set.add(id);write(key,[...set]);b.textContent=set.has(id)?on:off;b.setAttribute('aria-pressed',String(set.has(id)));showProgress();if(key==='saved'&&only&&!set.has(id)){$('ta-only-saved').focus();render()}});return b};
      actions.append(toggle(saved,'saved','Favorito','Guardar'),toggle(studied,'studied','Estudiado','Marcar estudiado'));card.append(actions);grid.append(card)
    }
    if(!result.length)grid.append(el('p','ta-muted','No hay resultados. Prueba con otro término o filtro.'));
  }
  $('ta-search').addEventListener('input',render);$('ta-category').addEventListener('change',render);$('ta-only-saved').addEventListener('change',render);
  const questions=[
    ['¿Qué define un algoritmo?',['Una secuencia finita de pasos','Una dirección de red','Una hoja de estilos'],0,'Un algoritmo organiza pasos para resolver un problema.'],
    ['¿Qué protege HTTPS?',['La memoria RAM','El transporte de datos mediante TLS','La clave primaria de una tabla'],1,'TLS cifra el transporte y permite autenticar al servidor.'],
    ['¿Qué identifica una fila de forma única?',['Una regla CSS','Una consulta DNS','Una clave primaria'],2,'Una clave primaria identifica inequívocamente una fila.'],
    ['¿Qué permite adaptar el diseño a pantallas diferentes?',['CSS responsive','SQL','DNS'],0,'CSS permite ajustar dimensiones, rejillas y estilos al contexto.'],
    ['¿Qué dato no conviene guardar en localStorage?',['Tema visual','Contraseña','Preferencia de categoría'],1,'localStorage no debe almacenar contraseñas ni secretos.']
  ];
  let current=0,score=0,answered=false;
  function question(focus=false){
    answered=false;const [prompt,options,correct,explanation]=questions[current];
    $('ta-quiz-step').textContent='Pregunta '+(current+1)+' de '+questions.length;
    $('ta-question').textContent=prompt;$('ta-feedback').textContent='';$('ta-next').disabled=true;
    $('ta-next').textContent=current===questions.length-1?'Ver resultado':'Siguiente';$('ta-options').replaceChildren();
    options.forEach((answer,i)=>{const b=el('button','',answer);b.type='button';b.addEventListener('click',()=>{if(answered)return;answered=true;if(i===correct)score++;for(const [j,item] of [...$('ta-options').children].entries()){item.disabled=true;if(j===correct)item.dataset.result='correct';else if(j===i)item.dataset.result='incorrect'}$('ta-feedback').textContent=(i===correct?'Correcto. ':'Respuesta incorrecta. ')+explanation;$('ta-next').disabled=false;$('ta-next').focus()});$('ta-options').append(b)});
    if(focus)$('ta-question').focus();
  }
  $('ta-next').addEventListener('click',()=>{if(!answered)return;if(current<questions.length-1){current++;question(true)}else{best=Math.max(best,score);write('best',best);$('ta-question').textContent='Resultado: '+score+' de '+questions.length;$('ta-quiz-step').textContent='Cuestionario completado';$('ta-options').replaceChildren();$('ta-feedback').textContent='Puedes repasar los conceptos y volver a intentarlo.';$('ta-next').disabled=true;$('ta-question').focus();showProgress()}});
  $('ta-restart').addEventListener('click',()=>{current=0;score=0;question(true)});
  $('ta-reset-study').addEventListener('click',()=>{saved.clear();studied.clear();best=0;write('saved',[]);write('studied',[]);write('best',0);render();showProgress()});
  render();question();showProgress();
})();
