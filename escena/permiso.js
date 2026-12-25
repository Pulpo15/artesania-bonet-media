// Solo se carga si el visitante ha aceptado las cookies: busca la ultima version de la escena y avisa a la pagina de que ya puede abrirla.
// Para publicar una version nueva: subir los cambios, poner el SHA de ese commit en version.txt, subirlo y abrir
// https://purge.jsdelivr.net/gh/Pulpo15/artesania-bonet-media@main/escena/version.txt
// Un enlace con #escena= o #pieza= abre el configurador solo.
(function(){
  var R='https://cdn.jsdelivr.net/gh/Pulpo15/artesania-bonet-media@',ya=0;
  function pon(s){window.abmB=R+s+'/escena/'}
  function listo(){if(ya)return;ya=1;window.abmOk=1;document.dispatchEvent(new Event('abm-ok'));if(/^#(escena|pieza)=/.test(location.hash))setTimeout(function(){var b=document.getElementById('abm');if(b)b.click()},50)}
  pon('03bbbe65492d036d99314f7daa268cd8b25a96e0');
  fetch(R+'main/escena/version.txt',{cache:'no-cache'}).then(function(r){return r.ok?r.text():''}).then(function(t){t=t.trim();if(/^[0-9a-f]{40}$/.test(t))pon(t)}).catch(function(){}).then(listo);
  setTimeout(listo,2500);
})();
