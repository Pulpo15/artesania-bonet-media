# python3 ficha.py imagenes paquete.js datos.json REPO  -> REPO/<carpeta>/ y prueba.png
# python3 ficha.py codigo datos.json SHA                -> ca.txt y es.txt (codigo para Hooba)
import sys,os,json,base64,html
from urllib.parse import quote
if sys.argv[1]=='imagenes':
  import cv2,numpy as np
  from playwright.sync_api import sync_playwright
  t=open(sys.argv[2]).read();P=json.loads(t[t.index('{'):]);j=json.load(open(sys.argv[3]));R=sys.argv[4]+'/';O=R+j['carpeta']+'/';os.makedirs(O+'giro',exist_ok=True)
  B=lambda n:base64.b64decode(P[n]);I=lambda n:cv2.imdecode(np.frombuffer(B(n),np.uint8),1);M=json.loads(B('medidas.json'))
  for n,s in[(f'giro/{i:02d}.jpg',)*2 for i in range(48)]+[('1.jpg','1.jpg'),('detalle.jpg','3.jpg')]:open(O+s,'wb').write(B(n))
  x0,y0,x1,y1=M['caja'];l=min(800,int(max(x1-x0,y1-y0)*1.27));c=lambda a,b:max(0,min(800-l,(a+b-l)//2));zx,zy=c(x0,x1),c(y0,y1)
  L,C=I('giro/00.jpg'),I('moneda.jpg');cv2.imwrite(O+'mini.jpg',L[zy:zy+l,zx:zx+l])
  d=np.abs(L.astype(np.int16)-C).max(2).astype(np.float32);d[:,:x1+10]=0
  a=cv2.morphologyEx((cv2.GaussianBlur(d,(0,0),2)>2.2).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15)))
  _,q,s,_=cv2.connectedComponentsWithStats(a);a=(q==1+np.argmax(s[1:,4])).astype(np.uint8)*255
  a=np.minimum(cv2.GaussianBlur(cv2.dilate(a,np.ones((9,9))),(0,0),5),(np.clip((np.arange(800)-x1-15)/35,0,1)*255).astype(np.uint8)[None])
  # misma moneda en todas las piezas: cambia la del render por moneda-patron.png (borde de 4 px) y conserva tamano, sitio y sombra
  X,Y,W,H=M['moneda_caja'];T=cv2.imread(R+'moneda-patron.png',-1);h,w=T.shape[:2];kx,ky=(W+2)/(w-8),(H+2)/(h-8);T=cv2.resize(T,(round(w*kx),round(h*ky)),interpolation=cv2.INTER_AREA)
  v=np.zeros((800,800),np.uint8);cv2.ellipse(v,((X+W/2,Y+H/2),(W+5,H+5),0),255,-1);C=cv2.inpaint(C,v,3,cv2.INPAINT_TELEA).astype(np.float32)
  u=T[...,:3].astype(np.float32);u=np.clip(u+.5*(u-cv2.GaussianBlur(u,(0,0),1)),0,255);e=T[...,3:]/255.;oy,ox=round(Y-1-4*ky),round(X-1-4*kx);z=(slice(oy,oy+T.shape[0]),slice(ox,ox+T.shape[1]))
  C[z]=u*e+C[z]*(1-e);q=np.zeros((800,800),np.float32);q[z]=T[...,3];f=1-np.clip((Y+H*.72-np.arange(800))/(H*.2),0,1)[:,None];a=np.maximum(q,np.where(v>0,a*f,a)).astype(np.uint8);C=np.clip(C,0,255).astype(np.uint8)
  g=I('1.jpg');cv2.imwrite(O+'r.jpg',cv2.resize(g,(360,360),interpolation=cv2.INTER_AREA),[1,85,2,1])
  cv2.imwrite(O+'moneda.webp',np.dstack([C,a]),[cv2.IMWRITE_WEBP_QUALITY,90])
  mm={k:max(1,int(M[k]+.5)) for k in('alto','ancho','fondo')};j.update(mm=mm,zona=f'{zx},{zy},{l}');json.dump(j,open(sys.argv[3],'w'),ensure_ascii=False,indent=1)
  def caja(n):
    g=I(n).astype(int);m=cv2.morphologyEx((abs(g-g[5,5]).max(2)>14).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3)));y,x=np.where(m);return int(x.min()),int(y.min()),int(x.max())+1,int(y.max())+1,g.shape[0],g[5,5]
  f,s=caja('frente.jpg'),caja('lado.jpg');pf,ps=M['px_por_mm']['frente.jpg'],M['px_por_mm']['lado.jpg'];k=min(495/M['alto'],900/max(M['ancho'],M['fondo']))
  def pieza(n,b,p,Y,W,H=None):
    e=k/p;w,h=(b[2]-b[0])*e,(b[3]-b[1])*e;X=(790 if w<760 else 860)-w/2;yb=Y+h+46
    r=f'<svg x="{X-20}" y="{Y-12}" width="{w+40}" height="{h+24}" viewBox="{b[0]-20/e} {b[1]-12/e} {(w+40)/e} {(h+24)/e}"><image href="data:image/jpeg;base64,{P[n]}" width="{b[4]}" height="{b[4]}"/></svg><g class="l"><path d="M{X} {Y+h+16}V{yb+18}M{X+w} {Y+h+16}V{yb+18}M{X} {yb}H{X+w}"/><path class="f" d="M{X} {yb}l20-9v18zM{X+w} {yb}l-20-9v18z"/></g><text x="{X+w/2}" y="{yb+66}" text-anchor="middle">{W} mm</text>'
    if H:
      A=X-60;r+=f'<g class="l"><path d="M{X-14} {Y}H{A-18}M{X-14} {Y+h}H{A-18}M{A} {Y}V{Y+h}"/><path class="f" d="M{A} {Y}l-9 20h18zM{A} {Y+h}l-9-20h18z"/></g><text x="{A-30}" y="{Y+h/2+20}" text-anchor="end">{H} mm</text>'
    return r
  bg=f[5];v='<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="1400" style="background:rgb(%d,%d,%d)"><style>text{font:600 58px "Open Sans","DejaVu Sans",Arial,sans-serif;fill:T}.l path{stroke:T;stroke-width:4;fill:none}.l .f{fill:T;stroke:none}</style>'.replace('T','#fff' if bg.mean()<128 else '#111')%(bg[2],bg[1],bg[0])
  v+=pieza('frente.jpg',f,pf,55,mm['ancho'],mm['alto'])+pieza('lado.jpg',s,ps,738,mm['fondo'])+'</svg>'
if sys.argv[1]=='codigo':j=json.load(open(sys.argv[2]))
TEL='34666433931'
ICO=dict(w='M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1',f='M7 10v4h3v7h4v-7h3l1-4h-4V8a1 1 0 0 1 1-1h3V3h-3a5 5 0 0 0-5 5v2H7',p='M8 20l4-9M10.7 14c.44 1.26 1.43 2 2.55 2 2.07 0 3.75-1.55 3.75-4a5 5 0 1 0-9.7 1.7M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0',l='M9 15l6-6M11 6l1.5-1.5a5 5 0 0 1 7 7L18 13M13 18l-1.5 1.5a5 5 0 0 1-7-7L6 11')
CSS='.ab-b{display:flex;align-items:center;justify-content:center;min-height:54px;border-radius:10px;background:#c62828;color:#fff!important;font-weight:700;font-size:18px;text-decoration:none!important}.ab-b:hover{background:#a31f1f}.ab-s{font-size:14px;color:#555}.ab-c{text-align:center;margin:8px 0 20px}.ab-f{background:#f9e9e9;border-radius:16px;padding:6px 18px;margin:20px 0 10px}.ab-f div{display:flex;justify-content:space-between;gap:16px;padding:11px 0;border-top:1px solid #eccfcf}.ab-f div:first-child{border:0}.ab-f span{text-align:right}.ab-f small{display:block}.ab-d{background:#c62828;color:#fff;border-radius:16px;text-align:center;padding:20px 18px;margin:28px 0}.ab-d h2{color:#fff;margin:0 0 4px}.ab-d p{margin:0}.ab-r{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0 28px}.ab-r a{color:inherit;text-decoration:none;font-size:14px;line-height:1.35}.ab-r img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;margin-bottom:6px}.ab-r b{display:block}.ab-k{display:flex;align-items:center;gap:12px;margin-bottom:24px}.ab-k b{margin-right:auto}.ab-k a,.ab-k button{width:46px;height:46px;flex:none;padding:0;border:0;border-radius:50%;background:#f9e9e9;color:#b71c1c;display:grid;place-items:center;cursor:pointer}.ab-k a:hover,.ab-k button:hover{background:#c62828;color:#fff}.ab-k svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}'
# datos.json: 'precio' activa la barra fija del movil; 'puntos' [[x,y],...] en % de 1.jpg y ca/es 'puntos' [[titulo,frase],...] activan los puntos
def codigo(l,sha):
  t=j[l];V='https://cdn.jsdelivr.net/gh/Pulpo15/artesania-bonet-media@'+sha+'/';n=html.escape(t['nombre']);B='https://www.artesaniabonet.cat/'+('ca/cercador/' if l=='ca' else 'es/buscador/');u=B+t['url']+'/'
  T=dict(ca=('Demana-la per WhatsApp','Et contestem nosaltres, sense compromís','Mides','amplada × fons × alçada','Material','Per a figures de','Mides aproximades: cada peça pot variar una mica. La vista 3D és orientativa.','Artesans des de 1926','Pessebres i miniatures a Castelldefels','També et pot agradar','Comparteix','Copia l’enllaç','Enllaç copiat','Hola, m’interessa aquesta peça: ','Demana-la'),es=('Pedir por WhatsApp','Te contestamos nosotros, sin compromiso','Medidas','ancho × fondo × alto','Material','Para figuras de','Medidas aproximadas: cada pieza puede variar un poco. La vista 3D es orientativa.','Artesanos desde 1926','Belenes y miniaturas en Castelldefels','También te puede gustar','Compartir','Copiar enlace','Enlace copiado','Hola, me interesa esta pieza: ','Pedir'))[l]
  m=j['mm'];F=[(T[2],f"{m['ancho']} × {m['fondo']} × {m['alto']} mm<small>{T[3]}</small>")]+([(T[4],html.escape(t['material']))] if t.get('material') else [])+([(T[5],j['figuras'])] if j.get('figuras') else [])
  # 'escena': true en datos.json si la pieza ya esta en escena/app.js: boton que la abre colocada en el configurador
  E=(f'<a class="ab-e" href="/{"ca/munta-la-teva-escena" if l=="ca" else "es/monta-tu-escena"}/#pieza={j["carpeta"]}">{"Posa-la a la teva escena 3D" if l=="ca" else "Ponla en tu escena 3D"}</a><style>.ab-e{{display:flex;align-items:center;justify-content:center;min-height:50px;margin:0 0 22px;border:2px solid #c62828;border-radius:10px;color:#c62828!important;font-weight:700;font-size:17px;text-decoration:none!important}}</style>' if j.get('escena') else '')
  U=quote(u,safe='');w=quote(t['nombre']+' - Artesania Bonet');S=lambda k:f'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="{ICO[k]}"/></svg>';A=lambda h,x,k:f'<a href="{h}" target="_blank" rel="noopener" aria-label="{x}">{S(k)}</a>'
  return (f'<a class="ab-b" href="https://wa.me/{TEL}?text={quote(T[13]+t["nombre"]+" "+u,safe="")}" target="_blank" rel="noopener">{T[0]}</a><p class="ab-s ab-c">{T[1]}</p>{E}<p>{html.escape(t["texto"])}</p><div class="ab-f">'+''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a,b in F)+f'</div><p class="ab-s">{T[6]}</p>'
  f'<div class="ab-visor" data-producto="{j["carpeta"]}" data-fotos="3" data-zona="{j["zona"]}" data-moneda="1" data-nombre="{n}"'+(" data-puntos='"+json.dumps([[*p,*x] for p,x in zip(j['puntos'],t['puntos'])],ensure_ascii=False,separators=(',',':')).replace('&','&amp;').replace("'","&#39;")+"'" if j.get('puntos') else '')+f'></div><script src="{V}visor.js"></script>'
  f'<div class="ab-d"><h2>{T[7]}</h2><p>{T[8]}</p></div><h2>{T[9]}</h2><div class="ab-r">'+''.join(f'<a href="{B}{r[l][1]}/" data-foto="{r["carpeta"]}">{html.escape(r[l][0])}'+(f'<b>{r["precio"]}</b>' if r.get('precio') else '')+'</a>' for r in j['relacionadas'])+'</div>'
  f'<div class="ab-k"><b>{T[10]}</b>'+A(f'https://wa.me/?text={w}%20{U}','WhatsApp','w')+A(f'https://www.facebook.com/sharer/sharer.php?u={U}','Facebook','f')+A(f'https://www.pinterest.com/pin/create/button/?url={U}&amp;media={quote(V+j["carpeta"]+"/1.jpg",safe="")}&amp;description={w}','Pinterest','p')
  +f'<button type="button" id="ab-cop" aria-label="{T[11]}" title="{T[11]}">{S("l")}</button></div><style>{CSS}</style>'
  +(f'<div class="ab-m" id="ab-bar"><span>{n}<b>{j["precio"]}</b></span><a class="ab-b" href="https://wa.me/{TEL}?text={quote(T[13]+t["nombre"]+" "+u,safe="")}" target="_blank" rel="noopener">{T[14]}</a></div>'
  '<style>.ab-m{position:fixed;left:0;right:0;bottom:0;z-index:90;display:none;align-items:center;gap:14px;padding:10px 16px calc(10px + env(safe-area-inset-bottom)) 100px;background:#fff;box-shadow:0 -2px 14px rgba(0,0,0,.16);transform:translateY(110%);visibility:hidden;transition:transform .25s,visibility .25s}.ab-m.v{transform:none;visibility:visible}.ab-m span{flex:1;min-width:0;font-size:14px;line-height:1.25;color:#333}.ab-m span b{display:block;font-size:20px;color:#111}.ab-m .ab-b{min-height:48px;padding:0 24px;font-size:17px}@media(max-width:900px){.ab-m{display:flex}body{padding-bottom:76px}}</style>'
  "<script>(function(){var m=document.getElementById('ab-bar'),b=document.querySelector('.ab-b');document.body.appendChild(m);new IntersectionObserver(function(e){m.classList.toggle('v',!e[e.length-1].isIntersecting)}).observe(b)})();</script>" if j.get('precio') else '')+
  f"<script>(function(){{var c=document.getElementById('ab-cop'),u='{u}',h=c.innerHTML;c.onclick=function(){{navigator.clipboard.writeText(u).then(function(){{c.textContent='✓';c.title='{T[12]}';setTimeout(function(){{c.innerHTML=h}},2000)}},function(){{prompt('{T[11]}',u)}})}}}})();</script>")
if sys.argv[1]=='codigo':
  for l in('ca','es'):open(l+'.txt','w').write(codigo(l,sys.argv[3]))
else:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport=dict(width=1400,height=1400));g.set_content('<body style="margin:0">'+v);g.wait_for_timeout(500);g.screenshot(path=O+'2.jpg',type='jpeg',quality=90)
    g=b.new_page(viewport=dict(width=390,height=844));er=[];g.on('pageerror',lambda e:er.append(str(e)))
    def ruta(r):
      u=r.request.url
      if u=='https://x.test/':return r.fulfill(content_type='text/html; charset=utf-8',body='<!doctype html><html lang="es"><meta name=viewport content="width=device-width"><body style="font-family:sans-serif;margin:16px"><div><ul><li><img src="https://x.test/@P/'+j['carpeta']+'/1.jpg"></li></ul></div><div><h1>'+j['es']['nombre']+'</h1>'+codigo('es','P')+'</div>')
      f=R+u.split('@P/')[-1];return r.fulfill(path=f) if '@P/' in u and os.path.exists(f) else r.abort()
    g.route('**/*',ruta);g.goto('https://x.test/');g.wait_for_timeout(700);g.click('.ab-mini >> nth=1');g.wait_for_timeout(1500);S=[g.screenshot()];g.click('.ab-mon');g.wait_for_timeout(900);S.append(g.screenshot());g.click('.ab-mini >> nth=2');g.wait_for_timeout(900);S.append(g.screenshot())
    cv2.imwrite('prueba.png',np.hstack([cv2.imdecode(np.frombuffer(q,np.uint8),1) for q in S]));print('errores JS:',er,'| zona',j['zona'],'| mm',j['mm'])
