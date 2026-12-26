/* ====== Mini API do Baozi Store (simulação no navegador) ======
   Reproduz as rotas, os campos e o comportamento dos controllers do repositório baozi-store-api.
   Não existe Spring Boot nem MySQL aqui: tudo é JavaScript, com dados fictícios em memória. */
(function(){
  const root=document.getElementById("baozi-demo");if(!root)return;
  const $=s=>root.querySelector(s);
  const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const lg=()=>document.documentElement.lang==="pt-BR"?"pt":"en";

  const L={
    pt:{kicker:"Simulação interativa · Baozi Store",title:"Experimente a API do Baozi Store",code:"Ver o código real ↗",
      noteB:"Simulação no navegador.",
      note:"Não há Spring Boot nem MySQL rodando aqui: o Controller, o Model e o Repository são representados em JavaScript, com dados fictícios (os de teste do README do projeto) guardados só na memória desta página. As rotas, os campos e as respostas seguem o código da API; ao recarregar a página, os dados voltam ao início.",
      lRes:"Recurso",lOp:"Operação",lId:"id (PathVariable)",lBody:"Corpo da requisição (JSON)",send:"Enviar requisição",reset:"Reiniciar dados",
      lReq:"Requisição",lResp:"Resposta",lFlow:"Caminho pelas camadas",lTbl:"Tabela no MySQL (simulada)",nClient:"Cliente HTTP",
      modelCap:"entidade usada pelo Controller e pelo Repository",
      idle:"Envie uma requisição para ver o caminho dela pelas camadas.",empty:"(tabela vazia)",noBody:"(sem corpo)",waiting:"…",
      opList:"GET lista",opGet:"GET por id",send1:"enviar",
      errId:"Informe um id inteiro, só com dígitos.",errField:f=>"Preencha o campo “"+f+"” ou desmarque-o.",errDate:f=>"O campo “"+f+"” precisa de uma data válida (AAAA-MM-DD).",liveResp:(c,t)=>"Resposta: "+c+" "+t+"."},
    en:{kicker:"Interactive simulation · Baozi Store",title:"Try the Baozi Store API",code:"View the real code ↗",
      noteB:"Browser simulation.",
      note:"There is no Spring Boot or MySQL running here: the Controller, Model and Repository are represented in JavaScript, with fictional data (the test data from the project's README) kept only in this page's memory. Routes, fields and responses follow the API's code; reloading the page resets the data.",
      lRes:"Resource",lOp:"Operation",lId:"id (PathVariable)",lBody:"Request body (JSON)",send:"Send request",reset:"Reset data",
      lReq:"Request",lResp:"Response",lFlow:"Path through the layers",lTbl:"MySQL table (simulated)",nClient:"HTTP client",
      modelCap:"entity used by the Controller and the Repository",
      idle:"Send a request to see its path through the layers.",empty:"(empty table)",noBody:"(no body)",waiting:"…",
      opList:"GET list",opGet:"GET by id",send1:"send",
      errId:"Enter an integer id, digits only.",errField:f=>"Fill in the “"+f+"” field or uncheck it.",errDate:f=>"The “"+f+"” field needs a valid date (YYYY-MM-DD).",liveResp:(c,t)=>"Response: "+c+" "+t+"."}
  };
  const tr=k=>L[lg()][k];

  const RES={
    clientes:{name:"Cliente",ctrl:"ClienteController",table:"cliente",cols:["id","nome","cliente_desde"],patch:"nome",
      fields:[{k:"nome",ty:"String",kind:"text",def:"Cliente 3"},{k:"clienteDesde",ty:"LocalDate",kind:"date",def:"2026-12-01"}],
      seed:[{id:1,nome:"Cliente 1",clienteDesde:"2026-11-28"},{id:2,nome:"Cliente 2",clienteDesde:"2026-05-21"}]},
    produtos:{name:"Produto",ctrl:"ProdutoController",table:"produto",cols:["id","nome","preco","estoque"],patch:"estoque",
      fields:[{k:"nome",ty:"String",kind:"text",def:"Novo produto"},{k:"preco",ty:"BigDecimal",kind:"dec",def:"14.50"},{k:"estoque",ty:"Boolean",kind:"bool",def:"true"}],
      seed:[{id:1,nome:"Baozi de Carne Suína",preco:14.5,estoque:true},{id:2,nome:"Baozi de Frango",preco:14.5,estoque:true}]},
    pedidos:{name:"Pedido",ctrl:"PedidoController",table:"pedido",cols:["id","cliente_id","produto_id","quantidade"],patch:"quantidade",
      fields:[{k:"clienteId",ty:"Long",kind:"int",def:"1"},{k:"produtoId",ty:"Long",kind:"int",def:"1"},{k:"quantidade",ty:"Integer",kind:"int",def:"2"}],
      seed:[{id:1,clienteId:1,produtoId:1,quantidade:2},{id:2,clienteId:2,produtoId:2,quantidade:4}]}
  };
  const RK=Object.keys(RES);
  const OPS=[
    {id:"post",m:"POST",idp:false,body:true},
    {id:"list",m:"GET",idp:false,body:false},
    {id:"get",m:"GET",idp:true,body:false},
    {id:"put",m:"PUT",idp:true,body:true},
    {id:"patch",m:"PATCH",idp:true,body:true},
    {id:"del",m:"DELETE",idp:true,body:false}
  ];
  const OP=id=>OPS.find(o=>o.id===id);
  const cap=s=>s[0].toUpperCase()+s.slice(1);

  let db;
  function seed(){db={};for(const k of RK)db[k]={rows:RES[k].seed.map(r=>({...r})),next:RES[k].seed.length+1}}
  seed();

  const st={res:"produtos",op:"post",idRaw:"1",inc:{},val:{},dirty:{}};
  /* id válido = só dígitos (com sinal opcional); a pré-visualização e o envio usam a mesma regra */
  const parseId=raw=>{const t=String(raw).trim();if(!/^-?\d+$/.test(t))return NaN;const n=Number(t);return Number.isSafeInteger(n)?n:NaN};
  /* data válida de verdade: o formato certo e um dia que existe no calendário */
  const validDate=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const d=new Date(v+"T00:00:00Z");return !isNaN(d)&&d.toISOString().slice(0,10)===v};
  const live=$("#bzLive");
  function say(m){live.textContent="";requestAnimationFrame(()=>{live.textContent=m})}
  /* recriar botões via innerHTML derruba o foco: guarda e devolve o foco ao mesmo botão */
  function withFocus(fn){
    const a=document.activeElement;let q=null;
    if(a&&a!==document.body&&root.contains(a)){if(a.dataset.res)q='[data-res="'+a.dataset.res+'"]';else if(a.dataset.op)q='[data-op="'+a.dataset.op+'"]'}
    fn();
    if(q){const n=root.querySelector(q);if(n&&n!==document.activeElement)n.focus({preventScroll:true})}
  }
  let last=null,run=null,ghost=null,flash=null,ghostT=0;

  /* ---------- formatação JSON (ordem dos campos como o Jackson serializa a entidade) ---------- */
  function jv(v,f){
    if(v===null||v===undefined)return "null";
    if(f&&f.kind==="dec")return Number(v).toFixed(2);
    if(f&&f.kind==="bool")return v?"true":"false";
    if(typeof v==="number")return String(v);
    return JSON.stringify(v);
  }
  function fmtObj(o,R,ind,withId){
    const pad=" ".repeat(ind),lines=[];
    if(withId)lines.push(pad+'  "id": '+o.id);
    for(const f of R.fields)if(f.k in o)lines.push(pad+'  "'+f.k+'": '+jv(o[f.k],f));
    return lines.length?"{\n"+lines.join(",\n")+"\n"+pad+"}":"{}";
  }
  function fmtList(rows,R){return rows.length?"[\n"+rows.map(r=>"  "+fmtObj(r,R,2,true)).join(",\n")+"\n]":"[]"}
  const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  function hl(s){
    return esc(s).replace(/("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g,
      (m,str,colon,kw,num)=>str?(colon?'<span class="k">'+str+"</span>"+colon:'<span class="s">'+str+"</span>"):'<span class="n">'+m+"</span>");
  }

  /* ---------- o "backend" simulado: cada operação segue o controller correspondente ---------- */
  function exec(opId,rk,id,body){
    const R=RES[rk],D=db[rk],M=R.name,C=R.ctrl,mv=M.toLowerCase(),rv=mv+"Repository",T=R.table;
    const path="/"+rk+(OP(opId).idp?"/"+id:"");
    const steps=[];
    const S=(n,pt,en,fx)=>steps.push({n,pt,en,fx});
    const mk=(i,b)=>{const e={id:i};for(const f of R.fields)e[f.k]=(f.k in b)?b[f.k]:null;return e};
    const found=D.rows.find(r=>r.id===id);
    const setters=R.fields.map(f=>"set"+cap(f.k)).join(", ");
    let status,text,out=null;
    switch(opId){
      case"post":{
        const nid=D.next,e=mk(nid,body);
        S("controller",`${C}.criar(@RequestBody ${M}) recebe o POST ${path}.`,`${C}.criar(@RequestBody ${M}) receives POST ${path}.`);
        S("model",`O JSON do corpo vira um objeto ${M}.`,`The JSON body becomes a ${M} object.`);
        S("repository",`${rv}.save(${mv}) → INSERT`,`${rv}.save(${mv}) → INSERT`);
        S("mysql",`Nova linha na tabela ${T}; o banco gera o id ${nid}.`,`New row in table ${T}; the database generates id ${nid}.`,()=>{D.rows.push(e);D.next++;flash={rk,id:nid,t:"new"}});
        S("controller",`Responde 201 Created com o ${M} salvo.`,`Responds 201 Created with the saved ${M}.`);
        status=201;text="Created";out=fmtObj(e,R,0,true);break}
      case"list":{
        const n=D.rows.length;
        S("controller",`${C}.listarTodos() recebe o GET ${path}.`,`${C}.listarTodos() receives GET ${path}.`);
        S("repository",`${rv}.findAll() → SELECT`,`${rv}.findAll() → SELECT`);
        S("mysql",`Lê ${n} linha(s) da tabela ${T}.`,`Reads ${n} row(s) from table ${T}.`);
        S("model",`Cada linha vira um objeto ${M}, convertido em JSON.`,`Each row becomes a ${M} object, converted to JSON.`);
        S("controller",`Responde 200 OK com a lista (${n} item(ns)).`,`Responds 200 OK with the list (${n} item(s)).`);
        status=200;text="OK";out=fmtList(D.rows.slice(),R);break}
      case"get":{
        S("controller",`${C}.buscarPorId(@PathVariable id) recebe o GET ${path}.`,`${C}.buscarPorId(@PathVariable id) receives GET ${path}.`);
        S("repository",`${rv}.findById(${id}) → SELECT`,`${rv}.findById(${id}) → SELECT`);
        if(found){
          S("mysql",`Linha com id ${id} encontrada na tabela ${T}.`,`Row with id ${id} found in table ${T}.`);
          S("model",`A linha vira um objeto ${M}, convertido em JSON.`,`The row becomes a ${M} object, converted to JSON.`);
          S("controller",`Responde 200 OK com o ${M}.`,`Responds 200 OK with the ${M}.`);
          status=200;text="OK";out=fmtObj(found,R,0,true);
        }else{
          S("mysql",`Nenhuma linha com id ${id} na tabela ${T}.`,`No row with id ${id} in table ${T}.`);
          S("controller","Optional vazio: responde 404 Not Found, sem corpo.","Empty Optional: responds 404 Not Found, no body.");
          status=404;text="Not Found";
        }break}
      case"put":case"patch":{
        const put=opId==="put",meth=put?"atualizar":"atualizarParcial",dv=put?"dadosAtualizados":"dadosParciais";
        S("controller",`${C}.${meth}(@PathVariable id, @RequestBody ${dv}) recebe o ${put?"PUT":"PATCH"} ${path}.`,`${C}.${meth}(@PathVariable id, @RequestBody ${dv}) receives ${put?"PUT":"PATCH"} ${path}.`);
        S("model",`O JSON do corpo vira um objeto ${M} (${dv}).`,`The JSON body becomes a ${M} object (${dv}).`);
        S("repository",`${rv}.findById(${id}) → SELECT`,`${rv}.findById(${id}) → SELECT`);
        if(found){
          const u={...found};
          for(const f of R.fields){
            if(put)u[f.k]=(f.k in body)?body[f.k]:null;
            else if(f.k in body&&body[f.k]!==null)u[f.k]=body[f.k];
          }
          S("mysql",`Linha com id ${id} encontrada na tabela ${T}.`,`Row with id ${id} found in table ${T}.`);
          S("controller",put?`Copia todos os campos de ${dv} para o objeto encontrado (${setters}); o que não veio no JSON fica null.`:`Atualiza só os campos de ${dv} que não vieram nulos.`,
                         put?`Copies every field from ${dv} onto the found object (${setters}); anything missing from the JSON becomes null.`:`Updates only the fields of ${dv} that are not null.`);
          S("repository",`${rv}.save(${mv}) → UPDATE`,`${rv}.save(${mv}) → UPDATE`);
          S("mysql",`Linha ${id} atualizada na tabela ${T}.`,`Row ${id} updated in table ${T}.`,()=>{Object.assign(found,u);flash={rk,id,t:"upd"}});
          S("controller",`Responde 200 OK com o ${M} atualizado.`,`Responds 200 OK with the updated ${M}.`);
          status=200;text="OK";out=fmtObj(u,R,0,true);
        }else{
          S("mysql",`Nenhuma linha com id ${id} na tabela ${T}.`,`No row with id ${id} in table ${T}.`);
          S("controller","Optional vazio: responde 404 Not Found, sem corpo.","Empty Optional: responds 404 Not Found, no body.");
          status=404;text="Not Found";
        }break}
      case"del":{
        S("controller",`${C}.deletar(@PathVariable id) recebe o DELETE ${path}.`,`${C}.deletar(@PathVariable id) receives DELETE ${path}.`);
        S("repository",`${rv}.existsById(${id}) → SELECT`,`${rv}.existsById(${id}) → SELECT`);
        if(found){
          S("mysql",`Linha com id ${id} existe na tabela ${T}.`,`Row with id ${id} exists in table ${T}.`);
          S("repository",`${rv}.deleteById(${id}) → DELETE`,`${rv}.deleteById(${id}) → DELETE`);
          S("mysql",`Linha ${id} removida da tabela ${T}.`,`Row ${id} removed from table ${T}.`,()=>{
            D.rows=D.rows.filter(r=>r.id!==id);ghost={rk,row:found};clearTimeout(ghostT);ghostT=setTimeout(()=>{ghost=null;renderTable()},reduce?0:650)});
          S("controller","Responde 204 No Content, sem corpo.","Responds 204 No Content, no body.");
          status=204;text="No Content";
        }else{
          S("mysql",`Nenhuma linha com id ${id} na tabela ${T}.`,`No row with id ${id} in table ${T}.`);
          S("controller","Responde 404 Not Found, sem corpo.","Responds 404 Not Found, no body.");
          status=404;text="Not Found";
        }break}
    }
    return{steps,status,text,out};
  }

  /* ---------- formulário ---------- */
  function prefill(resetInc){
    const R=RES[st.res],op=OP(st.op);
    if(resetInc)st.dirty={};
    const id=parseId(st.idRaw),row=op.idp?db[st.res].rows.find(r=>r.id===id):null;
    for(const f of R.fields){
      if(!resetInc&&st.dirty[f.k])continue; /* mudar só o id não apaga o que foi digitado */
      let v=row&&row[f.k]!=null?row[f.k]:f.def;
      if(f.kind==="dec")v=Number(v).toFixed(2);
      st.val[f.k]=String(v);
    }
    if(st.op==="patch"&&st.res==="produtos"&&!st.dirty.estoque)st.val.estoque="false"; /* exemplo do README: PATCH /produtos/1 {"estoque": false} */
    if(resetInc)for(const f of R.fields)st.inc[f.k]=st.op!=="patch"||f.k===R.patch;
  }
  function collect(){
    const R=RES[st.res],body={};
    for(const f of R.fields){
      if(!st.inc[f.k])continue;
      const raw=st.val[f.k];
      if(f.kind==="text")body[f.k]=String(raw);
      else if(f.kind==="date"){if(!validDate(raw))return{err:f.k,date:true};body[f.k]=raw}
      else if(f.kind==="dec"){const n=parseFloat(raw);if(raw===""||!isFinite(n))return{err:f.k};body[f.k]=Math.round(n*100)/100}
      else if(f.kind==="int"){const n=Number(raw);if(raw===""||!Number.isInteger(n))return{err:f.k};body[f.k]=n}
      else if(f.kind==="bool")body[f.k]=raw==="true";
    }
    return{body};
  }

  function renderRes(){
    withFocus(()=>{$("#bzRes").innerHTML=RK.map(k=>`<button type="button" data-res="${k}" aria-pressed="${k===st.res}">/${k}<i>${db[k].rows.length}</i></button>`).join("")});
  }
  function renderOps(){
    const k=st.res;
    withFocus(()=>{$("#bzOps").innerHTML=OPS.map(o=>{
      const lab=o.id==="list"?tr("opList"):o.id==="get"?tr("opGet"):o.m;
      return `<button type="button" data-op="${o.id}" aria-pressed="${o.id===st.op}">${lab}</button>`;
    }).join("")});
  }
  function renderFields(){
    const R=RES[st.res],op=OP(st.op);
    $("#bzIdBox").hidden=!op.idp;
    $("#bzFieldsBox").hidden=!op.body;
    if(!op.body){$("#bzFields").innerHTML="";return}
    $("#bzFields").innerHTML=R.fields.map(f=>{
      const dis=st.inc[f.k]?"":" disabled",v=st.val[f.k]??"";
      let inp;
      if(f.kind==="bool")inp=`<select data-val="${f.k}"${dis}><option value="true"${v==="true"?" selected":""}>true</option><option value="false"${v==="false"?" selected":""}>false</option></select>`;
      else{
        const type=f.kind==="date"?"date":f.kind==="text"?"text":"number",step=f.kind==="dec"?' step="0.01"':f.kind==="int"?' step="1"':"";
        inp=`<input type="${type}"${step} data-val="${f.k}" value="${esc(v).replace(/"/g,"&quot;")}"${dis}>`;
      }
      return `<div class="bz-f"><input type="checkbox" data-inc="${f.k}" aria-label="${tr("send1")} ${f.k}"${st.inc[f.k]?" checked":""}><span class="bz-fn">${f.k}<small>${f.ty}</small></span>${inp}</div>`;
    }).join("");
  }
  function renderReq(){
    const R=RES[st.res],op=OP(st.op),id=parseId(st.idRaw);
    const path="/"+st.res+(op.idp?"/"+(Number.isInteger(id)?id:"{id}"):"");
    let h='<span class="m">'+op.m+"</span> "+esc(path);
    if(op.body){const c=collect();h+='\n<span class="d">Content-Type: application/json</span>\n\n'+(c.body?hl(fmtObj(c.body,R,0,false)):"…")}
    $("#bzReq").innerHTML=h;
  }
  function renderNodes(){
    const R=RES[st.res];
    $("#nCtrl").textContent=R.ctrl;$("#nRepo").textContent=R.name+"Repository";$("#nDb").textContent=R.table;$("#nModel").textContent=R.name;
  }
  function setNode(n){root.querySelectorAll(".bz-n").forEach(e=>e.classList.toggle("on",e.dataset.n===n))}
  function renderTable(){
    const R=RES[st.res],rows=db[st.res].rows.map(r=>({r,c:""}));
    if(flash&&flash.rk===st.res){const x=rows.find(o=>o.r.id===flash.id);if(x)x.c=flash.t}
    if(ghost&&ghost.rk===st.res)rows.push({r:ghost.row,c:"del"});
    flash=null;
    const cell=(r,f)=>{
      const v=r[f.k];
      if(v===null||v===undefined)return '<td class="nul">NULL</td>';
      return "<td>"+esc(f.kind==="dec"?Number(v).toFixed(2):String(v))+"</td>";
    };
    const idf={k:"id",kind:"int"},cols=[idf,...R.fields];
    let h="<thead><tr>"+R.cols.map(c=>"<th>"+c+"</th>").join("")+"</tr></thead><tbody>";
    h+=rows.length?rows.map(o=>`<tr class="${o.c}">`+cols.map(f=>cell(o.r,f)).join("")+"</tr>").join(""):`<tr><td class="emp" colspan="${R.cols.length}">${tr("empty")}</td></tr>`;
    $("#bzTbl").innerHTML=h+"</tbody>";
    renderRes();
  }
  function renderSteps(){
    const ol=$("#bzSteps");
    if(!last){ol.innerHTML=`<li class="idle">${tr("idle")}</li>`;return}
    const tags={controller:"Controller",model:"Model",repository:"Repository",mysql:"MySQL"};
    ol.innerHTML=last.steps.map((s,i)=>{
      const cls=i<last.idx?"done":i===last.idx?"active":"";
      return `<li class="${cls}"><span class="bz-tag">${tags[s.n]}</span><span>${esc(s[lg()])}</span></li>`;
    }).join("");
  }
  function renderResp(){
    const stEl=$("#bzStatus"),pre=$("#bzResp");
    if(!last){stEl.hidden=true;pre.innerHTML="";return}
    stEl.hidden=false;
    if(!last.shown){stEl.className="bz-status";stEl.textContent=tr("waiting");pre.innerHTML="";return}
    stEl.textContent=last.status+" "+last.text;
    stEl.className="bz-status "+(last.status<300?"ok":"nf");
    pre.innerHTML=last.out===null?'<span class="d">'+tr("noBody")+"</span>":hl(last.out);
  }
  function renderAll(){renderRes();renderOps();renderFields();renderReq();renderNodes();renderTable();renderSteps();renderResp()}

  /* ---------- execução com animação passo a passo ---------- */
  function flushRun(){if(run){clearTimeout(run.t);const q=run.q;run=null;while(q.length)q.shift()()}}
  function send(){
    const msg=$("#bzMsg");msg.textContent="";
    const op=OP(st.op),R=RES[st.res];
    let id=NaN,body={};
    /* validação falhou: limpa a resposta anterior para não parecer o resultado desta tentativa */
    const fail=m=>{flushRun();last=null;setNode("");renderSteps();renderResp();msg.textContent=m};
    if(op.idp){id=parseId(st.idRaw);if(Number.isNaN(id)){fail(tr("errId"));return}}
    if(op.body){const c=collect();if(c.err){fail(c.date?tr("errDate")(c.err):tr("errField")(c.err));return}body=c.body}
    flushRun();
    const r=exec(st.op,st.res,id,body);
    last={steps:r.steps,idx:-1,status:r.status,text:r.text,out:r.out,shown:false};
    renderSteps();renderResp();
    const q=[];
    r.steps.forEach((s,i)=>q.push(()=>{last.idx=i;setNode(s.n);if(s.fx)s.fx();renderSteps();if(s.fx)renderTable()}));
    q.push(()=>{last.idx=r.steps.length;last.shown=true;setNode("client");renderSteps();renderResp();say(tr("liveResp")(last.status,last.text))});
    setNode("client");
    if(reduce){while(q.length)q.shift()();return}
    run={q,t:0};
    const tick=()=>{if(!run)return;const f=q.shift();if(f)f();if(q.length)run.t=setTimeout(tick,420);else run=null};
    run.t=setTimeout(tick,320);
  }
  function resetData(){flushRun();clearTimeout(ghostT);seed();last=null;ghost=null;flash=null;setNode("");$("#bzMsg").textContent="";renderAll()}

  /* ---------- eventos ---------- */
  root.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b)return;
    if(b.dataset.res){flushRun();clearTimeout(ghostT);last=null;ghost=null;setNode("");st.res=b.dataset.res;prefill(true);renderAll();return}
    if(b.dataset.op){st.op=b.dataset.op;prefill(true);renderOps();renderFields();renderReq();return}
    if(b.id==="bzSend")send();
    if(b.id==="bzReset")resetData();
  });
  root.addEventListener("input",e=>{
    const t=e.target;
    if(t.id==="bzId"){st.idRaw=t.value;prefill(false);renderFields();renderReq();return}
    if(t.dataset&&t.dataset.val){st.val[t.dataset.val]=t.value;st.dirty[t.dataset.val]=true;renderReq()}
  });
  root.addEventListener("change",e=>{
    const t=e.target;
    if(t.dataset&&t.dataset.inc){
      st.inc[t.dataset.inc]=t.checked;
      const el=root.querySelector('[data-val="'+t.dataset.inc+'"]');if(el)el.disabled=!t.checked;
      renderReq();return;
    }
    if(t.dataset&&t.dataset.val){st.val[t.dataset.val]=t.value;st.dirty[t.dataset.val]=true;renderReq()}
  });

  function renderStatic(){root.querySelectorAll("[data-bz]").forEach(el=>{el.textContent=tr(el.dataset.bz)})}
  window.__bzLang=()=>{$("#bzMsg").textContent="";renderStatic();renderAll()};
  prefill(true);renderStatic();renderAll();
})();
