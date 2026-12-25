// Solo se carga si el visitante ha aceptado las cookies: indica la version de la escena y avisa a la pagina de que ya puede abrirla.
// La web carga este archivo desde @main. Para publicar una version nueva: subir los cambios, poner aqui su SHA, subir y purgar en purge.jsdelivr.net.
window.abmB='https://cdn.jsdelivr.net/gh/Pulpo15/artesania-bonet-media@03bbbe65492d036d99314f7daa268cd8b25a96e0/escena/';window.abmOk=1;document.dispatchEvent(new Event('abm-ok'));
// Un enlace con #escena= o #pieza= abre el configurador solo.
if(/^#(escena|pieza)=/.test(location.hash))setTimeout(function(){var b=document.getElementById('abm');if(b)b.click()},50);
