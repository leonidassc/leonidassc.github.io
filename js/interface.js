/* ====== menu mobile ====== */
(function(){
  const btn=document.getElementById("menuBtn"),menu=document.getElementById("mobileMenu"),head=document.querySelector("header");
  if(!btn||!menu)return;
  const isOpen=()=>btn.getAttribute("aria-expanded")==="true";
  function set(open){btn.setAttribute("aria-expanded",String(open));menu.hidden=!open}
  btn.addEventListener("click",()=>set(!isOpen()));
  /* Esc fecha e, se o foco estava no cabeçalho ou no painel, devolve o foco ao botão */
  document.addEventListener("keydown",e=>{
    if(e.key!=="Escape"||!isOpen())return;
    const inside=head.contains(document.activeElement);
    set(false);
    if(inside)btn.focus();
  });
  /* clique ou toque fora do botão e do painel fecha (o foco fica onde o usuário clicou) */
  document.addEventListener("pointerdown",e=>{if(isOpen()&&!menu.contains(e.target)&&!btn.contains(e.target))set(false)});
  /* escolher uma seção fecha o painel; o foco segue para a seção de destino */
  menu.addEventListener("click",e=>{if(e.target.closest("a"))set(false)});
  /* Tab para fora do cabeçalho fecha o painel */
  head.addEventListener("focusout",e=>{if(isOpen()&&e.relatedTarget&&!head.contains(e.relatedTarget))set(false)});
  /* ao ampliar a janela, o menu mobile deixa de existir.
     O ponto de corte (880/881px) também está em css/styles.css: mude nos dois arquivos */
  matchMedia("(min-width:881px)").addEventListener("change",e=>{if(e.matches)set(false)});
})();

/* ====== reveal ====== */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll(".rv").forEach(e=>{
  if(e.getBoundingClientRect().top<innerHeight)e.classList.add("in"); /* o que já está na tela não pisca */
  io.observe(e);
});
/* só agora o CSS pode esconder o que ainda vai aparecer: se o script falhar antes, tudo fica visível */
document.documentElement.classList.add("js");

/* ====== tilt suave nos cards ====== */
if(matchMedia("(hover:hover)").matches&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  document.querySelectorAll(".card").forEach(c=>{
    c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect();
      c.style.setProperty("--ry",((e.clientX-r.left)/r.width-.5)*6+"deg");
      c.style.setProperty("--rx",-((e.clientY-r.top)/r.height-.5)*6+"deg")});
    c.addEventListener("pointerleave",()=>{c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")});
  });
}


/* abre e fecha um painel com altura e opacidade suaves (sem animação para quem pede menos movimento) */
const calm=matchMedia("(prefers-reduced-motion:reduce)");
function slide(el,open,done,instant){
  const snap=()=>{const s=getComputedStyle(el);return{height:el.offsetHeight+"px",marginTop:s.marginTop,paddingTop:s.paddingTop,paddingBottom:s.paddingBottom,borderTopWidth:s.borderTopWidth,borderBottomWidth:s.borderBottomWidth,opacity:s.opacity}};
  const zero={height:"0px",marginTop:"0px",paddingTop:"0px",paddingBottom:"0px",borderTopWidth:"0px",borderBottomWidth:"0px",opacity:0};
  const from=el.hidden?zero:snap(); /* se clicar no meio da animação, continua de onde está */
  if(el.anim){el.anim.cancel();el.anim=null}
  const end=()=>{el.hidden=!open;el.style.overflow="";el.anim=null;if(done)done()};
  if(open)el.hidden=false;
  if(instant||calm.matches||!el.animate)return end();
  const to=open?{...snap(),opacity:1}:zero;
  el.style.overflow="hidden";
  el.anim=el.animate([from,to],{duration:350,easing:"ease"});
  el.anim.onfinish=end;
}

/* demonstrações recolhidas: o botão abre/fecha o painel; ao abrir, o diagrama do Lumini recalcula as medidas */
document.querySelectorAll(".demo-toggle").forEach(b=>b.addEventListener("click",()=>{
  const p=document.getElementById(b.getAttribute("aria-controls")),open=b.getAttribute("aria-expanded")!=="true";
  b.setAttribute("aria-expanded",String(open));
  if(open)p.classList.add("in"); /* dispensa o efeito de entrada ao rolar */
  slide(p,open);
  if(open)window.dispatchEvent(new Event("resize"));
}));

/* currículo: painel na própria página. Computador com mouse mostra o PDF; telas de toque e até 768px,
   uma imagem dele, porque celulares e tablets não exibem PDF em iframe de forma confiável */
(()=>{
  const btn=document.getElementById("cvBtn"),panel=document.getElementById("cvPanel"),img=document.getElementById("cvImg");
  let frame=document.getElementById("cvFrame");
  /* o ponto de corte de 768px também está em css/styles.css: mude nos dois arquivos */
  const hero=btn.closest(".hero"),useImg=matchMedia("(max-width:768px), (pointer:coarse)");
  let isOpen=false;
  /* carrega só o que a largura atual mostra, e só depois que o painel é aberto */
  function load(){
    if(useImg.matches){
      if(img.getAttribute("src")!==img.dataset.src)img.src=img.dataset.src;
    }else if(frame.getAttribute("src")!==frame.dataset.src){
      if(!frame.getAttribute("src")){frame.src=frame.dataset.src;return}
      /* iframe já carregado é substituído por outro, para não criar entrada no "voltar" do navegador */
      const next=frame.cloneNode();next.src=frame.dataset.src;frame.replaceWith(next);frame=next;
    }
  }
  function setOpen(open){
    isOpen=open;
    if(open){
      /* fixa o topo onde está, para o título não subir (a abertura é centralizada) */
      const top=hero.firstElementChild.getBoundingClientRect().top-hero.getBoundingClientRect().top;
      hero.style.paddingTop=top+"px";hero.style.alignItems="flex-start";
      load();
    }
    slide(panel,open,()=>{if(!open)hero.style.paddingTop=hero.style.alignItems=""});
    btn.setAttribute("aria-expanded",String(open));
  }
  btn.addEventListener("click",e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    setOpen(!isOpen);
  });
  document.addEventListener("keydown",e=>{
    if(e.key!=="Escape"||!isOpen)return;
    const a=document.activeElement;
    if(a!==btn&&!panel.contains(a))return; /* Esc em outra parte da página não mexe no currículo */
    setOpen(false);btn.focus();
  });
  useImg.addEventListener("change",()=>{if(isOpen)load()});

  /* um currículo por idioma */
  function cvLang(){
    const en=document.documentElement.lang==="en";
    const file=en?"en/leonidas.pdf":"leonidas.pdf";
    btn.href=file;panel.querySelectorAll("a").forEach(a=>a.href=file);
    frame.dataset.src=file+"#navpanes=0&view=FitH";
    img.dataset.src=en?"img/cv-en.png":"img/cv-pt.png";
    img.alt=frame.title;
    if(isOpen)load();
  }
  window.__cvLang=cvLang;cvLang();
})();
