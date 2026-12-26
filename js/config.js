/* ====== PREENCHA AQUI: links e imagens ======
   Deixe "" para o item não aparecer. Imagens: caminho ou URL (ex.: "img/baozi.png"). */
const CONFIG = {
  links: {
    linkedin:"https://www.linkedin.com/in/leonidas-costa/", email:"mailto:leonidascostadev@gmail.com", github:"https://github.com/leonidassc",
    baozi_gh:"https://github.com/leonidassc/baozi-store-api", lumini_gh:"https://github.com/leonidassc/Lumini", cofrinho_gh:"https://github.com/leonidassc/cofrinho-de-moedas", burger_gh:"https://github.com/leonidassc/joguinho",
    kinu_gh:"https://github.com/leonidassc/kinu", kinu_site:"https://leonidassc.github.io/kinu/", amora_gh:"https://github.com/leonidassc/casa-amora", amora_site:"https://leonidassc.github.io/casa-amora/"
  },
  images: { baozi:"img/baozi.png", lumini:"img/lumini.jpg", cofrinho:"img/cofrinho.png", burger:"img/burger-rush.gif", kinu:"img/kinu.jpg", amora:"img/casa-amora.jpg" },
  /* enquadramento da imagem dentro do card (opcional) */
  imagePos: { baozi:"center 92%", kinu:"center top", amora:"center top" }
};
document.querySelectorAll("[data-link]").forEach(a=>{
  const u=CONFIG.links[a.dataset.link];
  if(u){a.href=u;if(/^https?:/i.test(u)){a.target="_blank";a.rel="noopener"}}else a.hidden=true;
});
document.querySelectorAll(".act,#contact-btns").forEach(c=>{
  if(![...c.children].some(x=>!x.hidden))c.hidden=true;
});
document.querySelectorAll("[data-img]").forEach(s=>{
  const u=CONFIG.images[s.dataset.img];
  if(u){const i=new Image();i.src=u;i.alt=s.dataset.alt||"";i.style.objectPosition=(CONFIG.imagePos&&CONFIG.imagePos[s.dataset.img])||"center";i.loading="lazy";s.appendChild(i);s.classList.add("has")}
});

