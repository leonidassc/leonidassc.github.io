/* ====== Diagrama explorável do Lumini (ilustração) ======
   Mostra a organização real do código do Lumini (pacotes, classes e quem usa quem).
   Os caminhos acesos são uma animação ilustrativa: não há servidor, Spring ou MySQL aqui. */
(function(){
  const root=document.getElementById("lumini-demo");if(!root)return;
  const $=s=>root.querySelector(s);
  const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const lg=()=>document.documentElement.lang==="pt-BR"?"pt":"en";
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

  const L={
    pt:{kicker:"Diagrama interativo · Lumini",title:"Explore a arquitetura do Lumini",code:"Ver o código real ↗",
      noteB:"Diagrama ilustrativo.",
      note:"Mostra a organização real do código do Lumini: as camadas, as classes e quem usa quem. A animação é uma ilustração do caminho de uma requisição, não há servidor rodando aqui. A arquitetura é em camadas, inspirada em Clean Architecture (não é uma implementação rigorosa). Aparecem só as funcionalidades já implementadas e apenas os caminhos de sucesso: cadastro, listagem e consulta de aulas por id.",
      lOp:"Operação",lSteps:"Passo a passo",replay:"Repetir animação",
      op0:"POST · cadastrar aula",op1:"GET · listar aulas",op2:"GET · aula por id",
      legFlow:"chamada entre camadas",legUse:"usa o modelo / a entidade",
      domCap:"modelo independente de persistência",
      lResp:"Responsabilidade",lCls:"Classes",lUses:"Usa",lUsedBy:"Usado por",lCode:"Trecho do código",
      none:"nenhum componente do projeto",hint:"Clique em um componente para ver os detalhes.",
      down:"ida",up:"volta",panel:"Detalhes do componente",liveStart:(o,n)=>o+": "+n+" passos, listados abaixo.",liveEnd:"Concluído: ",liveNode:n=>n+" selecionado. Detalhes no painel."},
    en:{kicker:"Interactive diagram · Lumini",title:"Explore the Lumini architecture",code:"View the real code ↗",
      noteB:"Illustrative diagram.",
      note:"It shows the real organization of Lumini's code: the layers, the classes and who uses whom. The animation illustrates the path of a request; there is no server running here. The architecture is layered, inspired by Clean Architecture (not a rigorous implementation). Only the features already implemented appear, and only success paths: creating, listing and fetching lessons by id.",
      lOp:"Operation",lSteps:"Step by step",replay:"Replay animation",
      op0:"POST · create lesson",op1:"GET · list lessons",op2:"GET · lesson by id",
      legFlow:"call between layers",legUse:"uses the model / the entity",
      domCap:"persistence-independent model",
      lResp:"Responsibility",lCls:"Classes",lUses:"Uses",lUsedBy:"Used by",lCode:"Code excerpt",
      none:"no component of the project",hint:"Click a component to see its details.",
      down:"down",up:"up",panel:"Component details",liveStart:(o,n)=>o+": "+n+" steps, listed below.",liveEnd:"Done: ",liveNode:n=>n+" selected. Details in the panel."}
  };
  const tr=k=>L[lg()][k];

  /* componentes: ordem = posição na grade */
  const NODES={
    c:{n:{pt:"Controller",en:"Controller"},cl:["LessonController"],col:1,row:1,
      resp:{pt:"Recebe as requisições HTTP em /api/v1/lessons, converte o corpo em objeto de domínio, chama o Use Case correspondente e devolve a resposta usando os DTOs.",
            en:"Receives the HTTP requests at /api/v1/lessons, turns the body into a domain object, calls the matching Use Case and returns the response using the DTOs."},
      cls:[["LessonController",{pt:"Três métodos: getAll (GET), create (POST) e getById (GET /{id}).",en:"Three methods: getAll (GET), create (POST) and getById (GET /{id})."}]],
      code:'@RequestMapping("/api/v1/lessons")\n@RequiredArgsConstructor\npublic class LessonController {\n    private final GetAllUseCase getAllUseCase;\n    private final CreateUseCase createUseCase;\n    private final GetById getById;\n    …\n}'},
    dto:{n:{pt:"DTOs",en:"DTOs"},cl:["CreateLessonRequest","LessonResponse"],col:2,row:1,
      resp:{pt:"Definem o formato dos dados que entram e saem pela API, sem expor o domínio diretamente.",en:"Define the shape of the data going in and out of the API, without exposing the domain directly."},
      cls:[["CreateLessonRequest",{pt:"Corpo do POST: carrega a description da aula.",en:"POST body: carries the lesson's description."}],
           ["LessonResponse",{pt:"Resposta da API (id e description). Tem fromDomain(Lesson) para converter a partir do domínio.",en:"API response (id and description). Has fromDomain(Lesson) to convert from the domain."}]],
      code:'public class CreateLessonRequest {\n    private String description;\n}\n\npublic class LessonResponse {\n    private Long id;\n    private String description;\n    public static LessonResponse fromDomain(Lesson lesson) { … }\n}'},
    u:{n:{pt:"Use Cases",en:"Use Cases"},cl:["CreateUseCase","GetAllUseCase","GetById"],col:1,row:2,
      resp:{pt:"Um Use Case por funcionalidade. Hoje cada um coordena a chamada e delega ao Gateway; não há regras de negócio adicionais nessas classes.",
            en:"One Use Case per feature. Today each one coordinates the call and delegates to the Gateway; there are no additional business rules in these classes."},
      cls:[["CreateUseCase",{pt:"Cadastro: delega ao LessonGateway.save.",en:"Creation: delegates to LessonGateway.save."}],
           ["GetAllUseCase",{pt:"Listagem: delega ao LessonGateway.getAll.",en:"Listing: delegates to LessonGateway.getAll."}],
           ["GetById",{pt:"Consulta por id: delega ao LessonGateway.findById.",en:"Fetch by id: delegates to LessonGateway.findById."}]],
      code:'// anotadas com @Service\n// CreateUseCase  → lessonGateway.save(lesson)\n// GetAllUseCase  → lessonGateway.getAll()\n// GetById        → lessonGateway.findById(id)'},
    dom:{n:{pt:"Domain",en:"Domain"},cl:["Lesson"],col:2,row:2,span:2,dom:true,
      resp:{pt:"O modelo de negócio: a classe Lesson (id e description). É Java puro com Lombok, sem JPA e sem Spring, e não depende de nenhuma outra classe do projeto.",
            en:"The business model: the Lesson class (id and description). Plain Java with Lombok, no JPA and no Spring, and it depends on no other class in the project."},
      cls:[["Lesson",{pt:"Campos Long id e String description.",en:"Fields Long id and String description."}]],
      code:'// Lombok apenas, sem anotações JPA\npublic class Lesson {\n    private Long id;\n    private String description;\n}'},
    g:{n:{pt:"Gateway",en:"Gateway"},cl:["LessonGateway"],col:1,row:3,
      resp:{pt:"Faz a ponte entre o domínio e a persistência: converte Lesson em LessonEntity (e o contrário) e chama o Repository. No projeto é uma classe concreta (@Component), não uma interface.",
            en:"Bridges the domain and persistence: converts Lesson to LessonEntity (and back) and calls the Repository. In the project it is a concrete class (@Component), not an interface."},
      cls:[["LessonGateway",{pt:"getAll(), save(Lesson) e findById(Long).",en:"getAll(), save(Lesson) and findById(Long)."}]],
      code:'getAll():   lessonRepository.findAll()\n              .stream().map(LessonEntity::toDomain).toList()\nsave(lesson):\n            lessonRepository.save(LessonEntity.fromDomain(lesson))\n              .toDomain()\nfindById(id):\n            lessonRepository.findById(id).get().toDomain()'},
    r:{n:{pt:"Repository",en:"Repository"},cl:["LessonRepository"],col:1,row:4,
      resp:{pt:"Acesso aos dados com Spring Data JPA. É a única interface do projeto.",en:"Data access with Spring Data JPA. It is the only interface in the project."},
      cls:[["LessonRepository",{pt:"Estende JpaRepository<LessonEntity, Long>.",en:"Extends JpaRepository<LessonEntity, Long>."}]],
      code:'public interface LessonRepository\n    extends JpaRepository<LessonEntity, Long> { }'},
    ent:{n:{pt:"Entities",en:"Entities"},cl:["LessonEntity"],col:2,row:4,
      resp:{pt:"A representação da aula no banco (JPA): mapeia a tabela lesson e converte de e para o domínio.",en:"The lesson as stored in the database (JPA): maps the lesson table and converts to and from the domain."},
      cls:[["LessonEntity",{pt:"@Entity da tabela lesson, id gerado por IDENTITY. toDomain() e fromDomain(Lesson) (este último não copia o id).",en:"@Entity of the lesson table, id generated by IDENTITY. toDomain() and fromDomain(Lesson) (the latter does not copy the id)."}]],
      code:'@Entity\n@Table(name = "lesson")\npublic class LessonEntity {\n    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)\n    private Long id;\n    private String description;\n    public Lesson toDomain() { … }\n    public static LessonEntity fromDomain(Lesson lesson) { … }\n}'},
    m:{n:{pt:"MySQL",en:"MySQL"},cl:["lesson"],col:1,row:5,db:true,
      resp:{pt:"Banco de dados relacional. A conexão é configurada no application.properties e a tabela lesson é criada pelo Hibernate (ddl-auto=update).",en:"Relational database. The connection is set in application.properties and the lesson table is created by Hibernate (ddl-auto=update)."},
      cls:[["lesson",{pt:"Tabela com as colunas id e description.",en:"Table with the id and description columns."}]],
      code:'spring.datasource.url=jdbc:mysql://localhost:3306/lumini\nspring.jpa.hibernate.ddl-auto=update'}
  };
  const ORDER=["c","dto","u","dom","g","r","ent","m"];

  /* arestas: tipo flow = chamada entre camadas; use = depende do modelo/entidade.
     pontos: [fração x, fração y] no nó de origem e de destino ("y" = mantém a altura da origem) */
  const EDGES={
    "c-u":{a:"c",b:"u",t:"flow",p:[[.5,1],[.5,0]]},
    "u-g":{a:"u",b:"g",t:"flow",p:[[.5,1],[.5,0]]},
    "g-r":{a:"g",b:"r",t:"flow",p:[[.5,1],[.5,0]]},
    "r-m":{a:"r",b:"m",t:"flow",p:[[.5,1],[.5,0]]},
    "c-dto":{a:"c",b:"dto",t:"use",p:[[1,.5],[0,.5]]},
    "c-dom":{a:"c",b:"dom",t:"use",p:[[1,.85],[0,.1]]},
    "u-dom":{a:"u",b:"dom",t:"use",p:[[1,.5],[0,"y"]]},
    "g-dom":{a:"g",b:"dom",t:"use",p:[[1,.4],[0,"y"]]},
    "dto-dom":{a:"dto",b:"dom",t:"use",p:[[.5,1],[.5,0]]},
    "ent-dom":{a:"ent",b:"dom",t:"use",p:[[.5,0],[.5,1]]},
    "r-ent":{a:"r",b:"ent",t:"use",p:[[1,.5],[0,.5]]},
    "g-ent":{a:"g",b:"ent",t:"use",p:[[1,.85],[0,.2]]}
  };

  const C=s=>"<code>"+s+"</code>";
  /* operações: 5 passos de ida, 4 de volta (só caminho de sucesso) */
  const OPS=[
    {route:"POST /api/v1/lessons",steps:[
      {d:"d",nodes:["c","dto","dom"],edges:["c-dto","c-dom"],pt:"O "+C("create")+" recebe o POST; o corpo vira "+C("CreateLessonRequest")+" e o controller monta "+C("new Lesson(null, description)")+".",en:"The "+C("create")+" method receives the POST; the body becomes "+C("CreateLessonRequest")+" and the controller builds "+C("new Lesson(null, description)")+"."},
      {d:"d",nodes:["u","dom"],edges:["c-u","u-dom"],pt:"O controller chama o "+C("CreateUseCase")+" passando a "+C("Lesson")+".",en:"The controller calls "+C("CreateUseCase")+" passing the "+C("Lesson")+"."},
      {d:"d",nodes:["g","ent","dom"],edges:["u-g","g-dom","g-ent"],pt:"O Use Case delega ao "+C("LessonGateway.save")+", que converte com "+C("LessonEntity.fromDomain")+".",en:"The Use Case delegates to "+C("LessonGateway.save")+", which converts with "+C("LessonEntity.fromDomain")+"."},
      {d:"d",nodes:["r","ent"],edges:["g-r","r-ent"],pt:"O Gateway chama "+C("lessonRepository.save(entity)")+".",en:"The Gateway calls "+C("lessonRepository.save(entity)")+"."},
      {d:"d",nodes:["m"],edges:["r-m"],pt:"O JPA grava a linha na tabela "+C("lesson")+" (INSERT); o id é gerado pelo banco (IDENTITY).",en:"JPA writes the row to the "+C("lesson")+" table (INSERT); the id is generated by the database (IDENTITY)."},
      {d:"u",nodes:["r","ent"],edges:["r-m"],pt:"O Repository devolve a "+C("LessonEntity")+" salva, já com o id.",en:"The Repository returns the saved "+C("LessonEntity")+", now with its id."},
      {d:"u",nodes:["g","ent","dom"],edges:["g-r","ent-dom","g-dom"],pt:"O Gateway converte com "+C("toDomain()")+" e devolve uma "+C("Lesson")+".",en:"The Gateway converts with "+C("toDomain()")+" and returns a "+C("Lesson")+"."},
      {d:"u",nodes:["u"],edges:["u-g"],pt:"O Use Case devolve a "+C("Lesson")+" ao controller.",en:"The Use Case returns the "+C("Lesson")+" to the controller."},
      {d:"u",nodes:["c","dto","dom"],edges:["c-u","c-dto","dto-dom"],pt:C("LessonResponse.fromDomain")+" monta a resposta: "+C("201 Created")+".",en:C("LessonResponse.fromDomain")+" builds the response: "+C("201 Created")+"."}
    ]},
    {route:"GET /api/v1/lessons",steps:[
      {d:"d",nodes:["c"],edges:[],pt:"O "+C("getAll")+" recebe o GET.",en:"The "+C("getAll")+" method receives the GET."},
      {d:"d",nodes:["u"],edges:["c-u"],pt:"O controller chama o "+C("GetAllUseCase")+".",en:"The controller calls "+C("GetAllUseCase")+"."},
      {d:"d",nodes:["g"],edges:["u-g"],pt:"O Use Case delega ao "+C("LessonGateway.getAll()")+".",en:"The Use Case delegates to "+C("LessonGateway.getAll()")+"."},
      {d:"d",nodes:["r"],edges:["g-r"],pt:"O Gateway chama "+C("lessonRepository.findAll()")+".",en:"The Gateway calls "+C("lessonRepository.findAll()")+"."},
      {d:"d",nodes:["m"],edges:["r-m"],pt:"O JPA consulta a tabela "+C("lesson")+" (SELECT).",en:"JPA queries the "+C("lesson")+" table (SELECT)."},
      {d:"u",nodes:["r","ent"],edges:["r-m","r-ent"],pt:"O Repository devolve a lista de "+C("LessonEntity")+".",en:"The Repository returns the list of "+C("LessonEntity")+"."},
      {d:"u",nodes:["g","ent","dom"],edges:["g-r","ent-dom","g-dom"],pt:"O Gateway aplica "+C("map(LessonEntity::toDomain)")+" e devolve a lista de "+C("Lesson")+".",en:"The Gateway applies "+C("map(LessonEntity::toDomain)")+" and returns the list of "+C("Lesson")+"."},
      {d:"u",nodes:["u"],edges:["u-g"],pt:"O Use Case devolve a lista ao controller.",en:"The Use Case returns the list to the controller."},
      {d:"u",nodes:["c","dto","dom"],edges:["c-u","c-dto","dto-dom"],pt:C("map(LessonResponse::fromDomain)")+" monta a resposta: "+C("200 OK")+".",en:C("map(LessonResponse::fromDomain)")+" builds the response: "+C("200 OK")+"."}
    ]},
    {route:"GET /api/v1/lessons/{id}",steps:[
      {d:"d",nodes:["c"],edges:[],pt:"O "+C("getById")+" recebe o GET e lê o id com "+C("@PathVariable")+".",en:"The "+C("getById")+" method receives the GET and reads the id with "+C("@PathVariable")+"."},
      {d:"d",nodes:["u"],edges:["c-u"],pt:"O controller chama o "+C("GetById")+" com o id.",en:"The controller calls "+C("GetById")+" with the id."},
      {d:"d",nodes:["g"],edges:["u-g"],pt:"O Use Case delega ao "+C("LessonGateway.findById(id)")+".",en:"The Use Case delegates to "+C("LessonGateway.findById(id)")+"."},
      {d:"d",nodes:["r"],edges:["g-r"],pt:"O Gateway chama "+C("lessonRepository.findById(id)")+".",en:"The Gateway calls "+C("lessonRepository.findById(id)")+"."},
      {d:"d",nodes:["m"],edges:["r-m"],pt:"O JPA consulta a tabela "+C("lesson")+" pelo id (SELECT).",en:"JPA queries the "+C("lesson")+" table by id (SELECT)."},
      {d:"u",nodes:["r","ent"],edges:["r-m","r-ent"],pt:"O Repository devolve a "+C("LessonEntity")+" encontrada.",en:"The Repository returns the "+C("LessonEntity")+" it found."},
      {d:"u",nodes:["g","ent","dom"],edges:["g-r","ent-dom","g-dom"],pt:"O Gateway converte com "+C("toDomain()")+" e devolve a "+C("Lesson")+".",en:"The Gateway converts with "+C("toDomain()")+" and returns the "+C("Lesson")+"."},
      {d:"u",nodes:["u"],edges:["u-g"],pt:"O Use Case devolve a "+C("Lesson")+" ao controller.",en:"The Use Case returns the "+C("Lesson")+" to the controller."},
      {d:"u",nodes:["c","dto","dom"],edges:["c-u","c-dto","dto-dom"],pt:C("LessonResponse.fromDomain")+" monta a resposta: "+C("200 OK")+".",en:C("LessonResponse.fromDomain")+" builds the response: "+C("200 OK")+"."}
    ]}
  ];

  const st={op:0,sel:"c",step:-1};
  let played=false,tm=0,due=0,left=0,running=false,userRun=false,inView=false;
  const stage=$("#lmStage"),opsEl=$("#lmOps"),stepsEl=$("#lmSteps"),panel=$("#lmPanel"),live=$("#lmLive");
  const wbr=t=>esc(t).replace(/([a-z])([A-Z])/g,"$1<wbr>$2"); /* quebra nomes longos entre palavras, não no meio */
  const plain=h=>h.replace(/<[^>]+>/g,"");
  function say(m){live.textContent="";requestAnimationFrame(()=>{live.textContent=m})}
  const NS="http://www.w3.org/2000/svg";

  /* ---- estrutura ---- */
  let svg;
  function build(){
    stage.innerHTML="";
    svg=document.createElementNS(NS,"svg");
    svg.setAttribute("class","lm-svg");svg.setAttribute("aria-hidden","true");
    svg.innerHTML='<defs><marker id="lmArr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0.8 L7,4 L0,7.2 Z" fill="#a48f78"/></marker></defs>';
    for(const id in EDGES){
      const e=EDGES[id],g=document.createElementNS(NS,"g");
      g.setAttribute("class",e.t);g.dataset.e=id;
      g.innerHTML='<path class="tr" marker-end="url(#lmArr)"/><path class="ld" pathLength="1"/>'+(e.t==="flow"?'<path class="lu" pathLength="1"/>':"");
      svg.appendChild(g);
    }
    stage.appendChild(svg);
    for(const k of ORDER){
      const d=NODES[k],b=document.createElement("button");
      b.type="button";b.className="lm-n"+(d.dom?" dom":"")+(d.db?" db":"");b.dataset.k=k;
      b.style.gridColumn=String(d.col);b.style.gridRow=d.span?d.row+" / span "+d.span:String(d.row);
      b.innerHTML='<b></b><span class="lm-cl"></span>'+(d.dom?'<span class="lm-cap"></span>':"");
      b.addEventListener("click",()=>{st.sel=k;renderPanel();mark();say(tr("liveNode")(NODES[k].n[lg()]))});
      stage.appendChild(b);
    }
    const leg=document.createElement("div");leg.className="lm-legend";leg.style.gridColumn="2";leg.style.gridRow="5";
    leg.innerHTML='<span><svg width="30" height="8"><line x1="0" y1="4" x2="30" y2="4" stroke="#a48f78" stroke-width="1.4"/></svg><em data-leg="legFlow"></em></span><span><svg width="30" height="8"><line x1="0" y1="4" x2="30" y2="4" stroke="#a48f78" stroke-width="1.4" stroke-dasharray="4 4"/></svg><em data-leg="legUse"></em></span>';
    stage.appendChild(leg);
  }

  const nodeEl=k=>stage.querySelector('.lm-n[data-k="'+k+'"]');
  function rect(k){const e=nodeEl(k);return{x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}}
  function layout(){
    if(!svg||!stage.offsetWidth)return;
    const W=stage.offsetWidth,H=stage.offsetHeight;
    svg.setAttribute("viewBox","0 0 "+W+" "+H);
    for(const id in EDGES){
      const e=EDGES[id],A=rect(e.a),B=rect(e.b);
      const x1=A.x+A.w*e.p[0][0],y1=A.y+A.h*e.p[0][1];
      const x2=B.x+B.w*e.p[1][0],y2=e.p[1][1]==="y"?y1:B.y+B.h*e.p[1][1];
      const horiz=e.p[0][0]===0||e.p[0][0]===1;
      let d,dr;
      if(horiz){const dx=(x2-x1)/2;
        d="M"+x1+","+y1+" C"+(x1+dx)+","+y1+" "+(x2-dx)+","+y2+" "+x2+","+y2;
        dr="M"+x2+","+y2+" C"+(x2-dx)+","+y2+" "+(x1+dx)+","+y1+" "+x1+","+y1;
      }else{const dy=(y2-y1)/2;
        d="M"+x1+","+y1+" C"+x1+","+(y1+dy)+" "+x2+","+(y2-dy)+" "+x2+","+y2;
        dr="M"+x2+","+y2+" C"+x2+","+(y2-dy)+" "+x1+","+(y1+dy)+" "+x1+","+y1;
      }
      const g=svg.querySelector('g[data-e="'+id+'"]');
      g.querySelector(".tr").setAttribute("d",d);
      g.querySelector(".ld").setAttribute("d",d);
      const lu=g.querySelector(".lu");if(lu)lu.setAttribute("d",dr);
    }
  }

  /* ---- textos ---- */
  function texts(){
    root.querySelectorAll("[data-lm]").forEach(e=>{e.textContent=tr(e.dataset.lm)});
    stage.querySelectorAll("[data-leg]").forEach(e=>{e.textContent=tr(e.dataset.leg)});
    const l=lg();
    for(const k of ORDER){
      const e=nodeEl(k),d=NODES[k];
      e.querySelector("b").textContent=d.n[l];
      e.querySelector(".lm-cl").innerHTML=d.cl.map(wbr).join(" · ");
      const cp=e.querySelector(".lm-cap");if(cp)cp.textContent=tr("domCap");
      e.setAttribute("aria-label",d.n[l]+": "+d.cl.join(", "));
    }
    /* os botões são criados uma vez e só atualizados: o foco do teclado não se perde */
    if(!opsEl.children.length)OPS.forEach((o,i)=>{
      const b=document.createElement("button");b.type="button";
      b.addEventListener("click",()=>{played=true;st.op=i;texts();play(true)});
      opsEl.appendChild(b);
    });
    [...opsEl.children].forEach((b,i)=>{b.textContent=tr("op"+i);b.setAttribute("aria-pressed",String(i===st.op))});
    $("#lmRoute").textContent=OPS[st.op].route;
    renderSteps();renderPanel();
  }

  function renderSteps(){
    const l=lg();stepsEl.innerHTML="";
    OPS[st.op].steps.forEach((s,i)=>{
      const li=document.createElement("li");
      li.innerHTML='<span class="bz-tag" title="'+esc(tr(s.d==="d"?"down":"up"))+'">'+(s.d==="d"?"↓":"↑")+" "+(i+1)+"</span><span>"+s[l]+"</span>";
      stepsEl.appendChild(li);
    });
    paintSteps();
  }
  function paintSteps(){
    [...stepsEl.children].forEach((li,i)=>{
      li.className=i<st.step?"done":i===st.step?"active":"";
      if(i===st.step)li.setAttribute("aria-current","step");else li.removeAttribute("aria-current");
    });
  }

  function renderPanel(){
    const l=lg(),k=st.sel,d=NODES[k];
    panel.setAttribute("aria-label",tr("panel"));
    const uses=[],by=[];
    for(const id in EDGES){const e=EDGES[id];if(e.a===k)uses.push(e.b);if(e.b===k)by.push(e.a)}
    const chips=a=>a.length?'<div class="lm-chips">'+a.map(x=>'<button type="button" data-go="'+x+'">'+esc(NODES[x].n[l])+"</button>").join("")+"</div>":'<div class="lm-chips"><em>'+esc(k==="dom"?tr("none"):"—")+"</em></div>";
    panel.innerHTML='<h4>'+esc(d.n[l])+'</h4><p>'+esc(d.resp[l])+'</p>'
      +'<span class="bz-lab">'+tr("lCls")+'</span><ul class="lm-cls">'+d.cls.map(c=>"<li><code>"+esc(c[0])+"</code> — "+esc(c[1][l])+"</li>").join("")+"</ul>"
      +'<span class="bz-lab">'+tr("lUses")+"</span>"+chips(uses)
      +'<span class="bz-lab">'+tr("lUsedBy")+"</span>"+chips(by)
      +'<span class="bz-lab">'+tr("lCode")+'</span><pre class="bz-code">'+esc(d.code)+"</pre>";
    panel.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>{st.sel=b.dataset.go;renderPanel();mark();nodeEl(st.sel).focus({preventScroll:true})})); /* o botão clicado deixa de existir: o foco vai para o componente escolhido */
    mark();
  }
  function mark(){
    const rel=new Set();
    for(const id in EDGES){const e=EDGES[id];if(e.a===st.sel)rel.add(e.b);if(e.b===st.sel)rel.add(e.a)}
    ORDER.forEach(k=>{const e=nodeEl(k);e.classList.toggle("sel",k===st.sel);e.classList.toggle("rel",rel.has(k));if(k===st.sel)e.setAttribute("aria-current","true");else e.removeAttribute("aria-current")});
  }

  /* ---- animação ---- */
  function resetLit(){
    svg.querySelectorAll(".ld,.lu").forEach(p=>{p.classList.add("nt");p.classList.remove("on","cu")});
    void svg.getBoundingClientRect();
    svg.querySelectorAll(".nt").forEach(p=>p.classList.remove("nt"));
    ORDER.forEach(k=>nodeEl(k).classList.remove("on","up","seen"));
    st.step=-1;paintSteps();
  }
  function apply(i){
    const steps=OPS[st.op].steps,s=steps[i];
    ORDER.forEach(k=>{const e=nodeEl(k);if(e.classList.contains("on")){e.classList.remove("on","up");e.classList.add("seen")}});
    s.nodes.forEach(k=>{const e=nodeEl(k);e.classList.remove("seen");e.classList.add("on");if(s.d==="u")e.classList.add("up")});
    s.edges.forEach(id=>{
      const g=svg.querySelector('g[data-e="'+id+'"]');
      if(s.d==="d")g.querySelector(".ld").classList.add("on");
      else if(EDGES[id].t==="flow")g.querySelector(".lu").classList.add("on");
      else{const p=g.querySelector(".ld");p.classList.add("cu","on")}
    });
    st.step=i;paintSteps();
  }
  /* agendador encadeado: mesma sequência e mesmo ritmo (250 ms até o 1º passo, 950 ms entre os seguintes),
     mas pausa fora da tela / aba oculta e retoma de onde parou, sem reiniciar */
  function schedule(ms){clearTimeout(tm);due=performance.now()+ms;tm=setTimeout(tick,ms)}
  function finish(){
    running=false;
    if(userRun){userRun=false;const s=OPS[st.op].steps;say(tr("liveEnd")+plain(s[s.length-1][lg()]))}
  }
  function tick(){
    tm=0;const steps=OPS[st.op].steps,n=st.step+1;
    if(n>=steps.length){finish();return}
    apply(n);
    if(n===steps.length-1)finish();else schedule(950);
  }
  function pause(){if(running&&tm){left=Math.max(0,due-performance.now());clearTimeout(tm);tm=0}}
  function resume(){if(running&&!tm&&inView&&!document.hidden)schedule(left)}
  function play(user){
    clearTimeout(tm);tm=0;resetLit();
    const steps=OPS[st.op].steps;userRun=!!user;
    if(user)say(tr("liveStart")(tr("op"+st.op),steps.length));
    if(reduce){for(let i=0;i<steps.length;i++)apply(i);finish();return}
    running=true;left=250;
    if(inView&&!document.hidden)schedule(250);
  }
  $("#lmReplay").addEventListener("click",()=>{played=true;play(true)});
  document.addEventListener("visibilitychange",()=>{document.hidden?pause():resume()});

  build();texts();
  const relayout=()=>{layout()};
  if(window.ResizeObserver)new ResizeObserver(relayout).observe(stage);
  addEventListener("resize",relayout);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
  relayout();

  window.__lmLang=()=>{texts();requestAnimationFrame(layout)};

  if("IntersectionObserver" in window){
    const io=new IntersectionObserver(es=>{
      const e=es[es.length-1];inView=e.isIntersecting;
      if(!played&&e.intersectionRatio>=.35){played=true;layout();play(false);return}
      inView?resume():pause();
    },{threshold:[0,.35]});
    io.observe(stage);
  }else{inView=true;played=true;play(false)}
})();
