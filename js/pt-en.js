/* ====== i18n ====== */
const T={
pt:{nav_demos:"Demonstrações",demo_t:"Teste na prática",demo_s:"Simulações interativas que rodam no navegador.",demo_open:"Testar simulação",demo_close:"Recolher simulação",dk1:"Simulação · API REST",dd1:"Faça requisições a uma mini API e acompanhe o caminho até o banco de dados.",dk2:"Diagrama interativo",dd2:"Explore o diagrama da arquitetura e clique nos componentes para ver os detalhes.",dk3:"Simulação · Java",dd3:"Adicione moedas, veja o total convertido para Real e simule retiradas.",nav_projects:"Projetos",nav_about:"Sobre",nav_edu:"Formação",nav_contact:"Contato",menu_btn:"Menu de navegação",
cta3:"Currículo",cv_close:"Fechar currículo",cv_tab:"Abrir PDF em nova aba",cv_title:"Currículo de Leônidas em PDF",t1:"Linguagem",t2:"Framework",t3:"Banco relacional",t4:"API web",more_t:"Outros projetos",api_p:"APIs REST",api_s:"API REST",oop:"POO",proj_k:"Portfólio",
h1:"Desenvolvedor <em>Back-end Java</em>",
lead:"Estudante de Engenharia de Software com foco em desenvolvimento back-end. Construo APIs REST com Java e Spring Boot, com persistência em MySQL.",
cta1:"Ver projetos",cta2:"Contato",
proj_t:"Projetos em Java",p1:"API desenvolvida com Java e Spring Boot, utilizando arquitetura MVC. Implementação de CRUD completo para gerenciamento de clientes, produtos e pedidos.",
p2k:"Projeto colaborativo",p2:"Back-end de uma plataforma de aprendizagem de Matemática e Física. Hoje é uma API REST em camadas, inspirada em Clean Architecture, para cadastrar, listar e consultar aulas por ID, com Spring Boot e MySQL. O objetivo é tornar o ensino mais dinâmico com gamificação.",p2s:"● Em desenvolvimento",
p3:"Aplicação desenvolvida em Java utilizando Programação Orientada a Objetos (POO), permitindo adicionar e remover moedas, consultar valores armazenados e converter o total para Real com taxas fixas de Dólar e Euro.",
p4k:"Jogo 2D",p4:"Jogo 2D desenvolvido em Python com Pygame como trabalho acadêmico. O jogador precisa coletar 10 itens enquanto evita inimigos que se movimentam pelo cenário.",
p5t:"Cozinha Japonesa",p5:"Site de um restaurante japonês fictício, com cardápio, sacola, temas claro e escuro e login simulado. É a recriação do meu TCC da ETEC, apresentado em 2015.",
p6k:"Protótipo",p6:"Protótipo de site para um espaço de manicure, com apresentação de profissionais e serviços, consulta de horários e fluxo de agendamento por profissional e serviço. Desenvolvido com HTML5, CSS3 e JavaScript, utilizando localStorage para armazenamento dos dados no navegador.",
p6s:"● Protótipo demonstrativo",site:"Ver site ↗",
edu_t:"Minha trajetória",e1w:"Em andamento · desde 2025",e1s:"2 anos concluídos",e1:"Foco em desenvolvimento back-end com Java, Spring Boot, APIs REST e bancos de dados relacionais (MySQL).",
e2s:"UFSCar (2022–2024) e USP (2025), por transferência · Não concluído",e2:"Na USP, participei de uma iniciação científica voluntária sobre teoria do caos e sistemas dinâmicos não lineares, aplicados ao estudo de redes neurais biológicas. A pesquisa envolvia o potencial de ação neuronal e mecanismos biofísicos relacionados, como a bomba de sódio e potássio.",
e3t:"Formação Técnica · ETEC",e3s:"Concluído",e3:"Ensino Médio integrado ao Técnico em Informática para Internet. SQL, lógica de programação e desenvolvimento front-end.",
c_t:"Vamos conversar?",c_p:"Estou em busca de oportunidades em desenvolvimento back-end Java. Me chame por onde preferir."},
en:{nav_demos:"Demos",demo_t:"Try it out",demo_s:"Interactive simulations that run in the browser.",demo_open:"Try the simulation",demo_close:"Collapse simulation",dk1:"Simulation · REST API",dd1:"Send requests to a mini API and follow the path down to the database.",dk2:"Interactive diagram",dd2:"Explore the architecture diagram and click the components to see the details.",dk3:"Simulation · Java",dd3:"Add coins, see the total converted to Real and simulate withdrawals.",nav_projects:"Projects",nav_about:"About",nav_edu:"Education",nav_contact:"Contact",menu_btn:"Navigation menu",
h1:"Java <em>Back-end Developer</em>",
lead:"Software Engineering student focused on back-end development. I build REST APIs with Java and Spring Boot, with MySQL persistence.",
cta1:"View projects",cta2:"Contact",cta3:"CV",cv_close:"Close CV",cv_tab:"Open PDF in new tab",cv_title:"Leônidas's CV in PDF",t1:"Language",t2:"Framework",t3:"Relational database",t4:"Web API",more_t:"Other projects",api_p:"REST APIs",api_s:"REST API",oop:"OOP",proj_k:"Portfolio",
proj_t:"Java Projects",p1:"API built with Java and Spring Boot, using MVC architecture. Full CRUD implementation for managing customers, products and orders.",
p2k:"Collaborative project",p2:"Back-end of a Math and Physics learning platform. Today it is a layered REST API, inspired by Clean Architecture, to create, list and fetch lessons by ID, using Spring Boot and MySQL. The goal is to make learning more engaging through gamification.",p2s:"● In development",
p3:"Application built in Java using Object-Oriented Programming (OOP), allowing users to add and remove coins, check stored values and convert the total to Real using fixed Dollar and Euro rates.",
p4k:"2D game",p4:"2D game built in Python with Pygame as an academic project. The player must collect 10 items while avoiding enemies that move around the stage.",
p5t:"Japanese Kitchen",p5:"Website for a fictional Japanese restaurant, with menu, cart, light and dark themes and a simulated login. It is a recreation of my ETEC final project, presented in 2015.",
p6k:"Prototype",p6:"Website prototype for a nail salon, presenting professionals and services, availability lookup and a booking flow by professional and service. Built with HTML5, CSS3 and JavaScript, using localStorage to store data in the browser.",
p6s:"● Demo prototype",site:"View site ↗",
edu_t:"My path",e1w:"In progress · since 2025",e1s:"2 years completed",e1:"Focus on back-end development with Java, Spring Boot, REST APIs and relational databases (MySQL).",
e2s:"UFSCar (2022–2024) and USP (2025), transferred · Not completed",e2:"At USP, I took part in a volunteer research project on chaos theory and nonlinear dynamical systems, applied to the study of biological neural networks. The research involved the neuronal action potential and related biophysical mechanisms, such as the sodium-potassium pump.",
e3t:"Technical Education · ETEC",e3s:"Completed",e3:"Integrated High School and Technical Program in Internet Computing. SQL, programming logic and front-end development.",
c_t:"Let's talk?",c_p:"I'm looking for opportunities in Java back-end development. Reach out wherever you prefer."}};
function setLang(l){
  document.documentElement.lang=l==="pt"?"pt-BR":"en";
  document.querySelectorAll("[data-i18n]").forEach(e=>{const v=T[l][e.dataset.i18n];if(v)e.textContent=v});
  document.querySelectorAll("[data-i18n-aria]").forEach(e=>{const v=T[l][e.dataset.i18nAria];if(v)e.setAttribute("aria-label",v)});
  document.querySelectorAll("[data-i18n-title]").forEach(e=>{const v=T[l][e.dataset.i18nTitle];if(v)e.title=v});
  if(window.__cvLang)window.__cvLang();if(window.__bzLang)window.__bzLang();if(window.__lmLang)window.__lmLang();if(window.__cfLang)window.__cfLang();
  document.querySelectorAll("[data-i18n-html]").forEach(e=>{const v=T[l][e.dataset.i18nHtml];if(v)e.innerHTML=v});
  document.querySelectorAll(".lang button").forEach(b=>{b.classList.toggle("on",b.dataset.l===l);b.setAttribute("aria-pressed",String(b.dataset.l===l))});
  document.querySelectorAll("[data-img] img").forEach(i=>{const sl=i.parentNode;i.alt=(l==="en"&&sl.dataset.altEn)||sl.dataset.alt||""});
  document.title=l==="pt"?"Leônidas · Desenvolvedor Back-end Java":"Leônidas · Java Back-end Developer";
  try{localStorage.setItem("lang",l)}catch(e){}
}
document.querySelectorAll(".lang button").forEach(b=>b.onclick=()=>setLang(b.dataset.l));
let saved="pt";try{saved=localStorage.getItem("lang")||(navigator.language.startsWith("pt")?"pt":"en")}catch(e){}
if(saved!=="en")saved="pt"; /* valor desconhecido no navegador cai em português */
setLang(saved);
document.getElementById("yr").textContent=new Date().getFullYear();
