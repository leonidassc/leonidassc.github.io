/* ===== Simulação interativa do Cofrinho (Java reproduzido no navegador) ===== */
(function(){
  const root=document.getElementById("cofrinho-demo");if(!root)return;
  const $=s=>root.querySelector(s);
  const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const lg=()=>document.documentElement.lang==="pt-BR"?"pt":"en";
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const K=s=>"<code>"+esc(s)+"</code>";
  const L={
    pt:{kicker:"Simulação interativa · Cofrinho de Moedas",title:"Experimente o Cofrinho de Moedas",code:"Ver o código real ↗",
      noteB:"Simulação no navegador.",
      note:"Não há Java rodando aqui: a lógica de Cofrinho, RetiradaService e ExtratoService foi reproduzida em JavaScript, com as mesmas mensagens, as taxas fixas (US$ 1 = R$ 5,25; € 1 = R$ 5,65) e o formato de números pt-BR. Os dados ficam só na memória da página e usam double, não BigDecimal, como no original. O programa também não valida valor zero ou negativo ao adicionar, e a simulação mantém esse comportamento. Aqui os valores aceitam vírgula ou ponto, e as opções dos menus são botões, por isso as mensagens de opção inválida não aparecem.",
      lMenu:"Menu principal",lCon:"Console · saída do programa Java",lSteps:"Passo a passo",
      lViz:"Visualização da demo",vizNote:"Não é saída do programa: mostra os objetos por dentro.",
      lList:"listaMoedas · ArrayList<Moeda>",lHist:"historico · List<String>",lCls:"Classes em ação",
      example:"Carregar exemplo",reset:"Reiniciar programa",
      o1:"1 · Adicionar",o2:"2 · Retirar",o3:"3 · Listar",o4:"4 · Total convertido",o5:"5 · Extrato",o0:"0 · Encerrar",
      lCur:"Moeda",lOpt:"Opção",lVal:"Valor",c0:"0 · Voltar",c1:"1 · Real",c2:"2 · Dólar",c3:"3 · Euro",
      r0:"0 · Voltar",r1:"1 · Esvaziar",r2:"2 · Real",r3:"3 · Dólar",r4:"4 · Euro",
      run:"Executar",bal:(n,v)=>"Saldo disponível em "+n+": "+v,ask:n=>"Qual valor deseja retirar em "+n+"?",cont:"Continuar",withdraw:"Retirar",
      bad:"Digite um número válido, por exemplo 12,50.",
      locked:"Como no Java, o programa aguarda o valor da retirada antes de voltar ao menu.",
      ended:"Programa encerrado. Use “Reiniciar programa” para começar de novo.",
      idle:"Escolha uma opção do menu e execute. Cada passo aparece aqui.",
      empty:"vazia",none:"sem registros",moeda:"moeda",
      aCon:"Console: saída do programa Java",aViz:"Visualização da demo, não é saída do programa",
      rst:"Programa reiniciado. Cofrinho vazio.",ex:"Exemplo carregado: Real 6,00, Real 4,00, Dólar 15,00 e Euro 7,00."},
    en:{kicker:"Interactive simulation · Cofrinho de Moedas",title:"Try Cofrinho de Moedas",code:"View the real code ↗",
      noteB:"Browser simulation.",
      note:"No Java is running here: the logic of Cofrinho, RetiradaService and ExtratoService was reproduced in JavaScript, with the same messages, the fixed rates (US$ 1 = R$ 5.25; € 1 = R$ 5.65) and pt-BR number format. Data lives only in page memory and uses double, not BigDecimal, as in the original. The program also does not validate zero or negative values when adding, and the simulation keeps that behavior. Here values accept a comma or a dot, and menu options are buttons, so invalid-option messages never appear.",
      lMenu:"Main menu",lCon:"Console · Java program output",lSteps:"Step by step",
      lViz:"Demo visualization",vizNote:"Not program output: it shows the objects inside.",
      lList:"listaMoedas · ArrayList<Moeda>",lHist:"historico · List<String>",lCls:"Classes at work",
      example:"Load example",reset:"Restart program",
      o1:"1 · Add",o2:"2 · Withdraw",o3:"3 · List",o4:"4 · Converted total",o5:"5 · Statement",o0:"0 · Quit",
      lCur:"Currency",lOpt:"Option",lVal:"Amount",c0:"0 · Back",c1:"1 · Real",c2:"2 · Dollar",c3:"3 · Euro",
      r0:"0 · Back",r1:"1 · Empty it",r2:"2 · Real",r3:"3 · Dollar",r4:"4 · Euro",
      run:"Run",bal:(n,v)=>"Available balance in "+({"Dólar":"Dollar"}[n]||n)+": "+v,ask:n=>"How much do you want to withdraw in "+({"Dólar":"Dollar"}[n]||n)+"?",cont:"Continue",withdraw:"Withdraw",
      bad:"Enter a valid number, for example 12,50.",
      locked:"As in Java, the program waits for the withdrawal amount before going back to the menu.",
      ended:"Program ended. Use “Restart program” to start again.",
      idle:"Pick a menu option and run it. Each step shows up here.",
      empty:"empty",none:"no records",moeda:"coin",
      aCon:"Console: Java program output",aViz:"Demo visualization, not program output",
      rst:"Program restarted. Empty piggy bank.",ex:"Example loaded: Real 6,00, Real 4,00, Dollar 15,00 and Euro 7,00."}
  };
  const tr=k=>L[lg()][k];

  /* ---------- formato: String.format("%.2f") do Java em pt-BR ---------- */
  function fmt2(x){
    const neg=x<0||Object.is(x,-0);
    const a=Math.abs(x);let s=String(a),r;
    if(/e/i.test(s)){r=a<1?"0,00":BigInt(a).toString()+",00"}
    else{
      const p=s.split("."),i=p[0],f=p[1]||"";
      const n=BigInt(i+(f+"00").slice(0,2))+(((f[2])||"0")>="5"?1n:0n);
      const t=n.toString().padStart(3,"0");r=t.slice(0,-2)+","+t.slice(-2);
    }
    return(neg?"-":"")+r;
  }
  const parseNum=t=>{const u=String(t).trim().replace(",",".");return/^[+-]?(\d+\.?\d*|\.\d+)$/.test(u)?parseFloat(u):NaN};
  const shown=t=>String(t).trim().replace(".",",");

  /* ---------- as três moedas: subclasses de Moeda ---------- */
  const C={"1":{cls:"Real",nome:"Real",sym:"R$",rate:1,k:"R"},"2":{cls:"Dolar",nome:"Dólar",sym:"US$",rate:5.25,k:"D"},"3":{cls:"Euro",nome:"Euro",sym:"€",rate:5.65,k:"E"}};
  const conv=c=>c.t==="1"?c.v:c.t==="2"?c.v*5.25:c.v*5.65;
  const MENU="\n================ COFRINHO DE MOEDAS ================\n1. Adicionar moeda\n2. Retirar dinheiro do cofrinho\n3. Listar moedas\n4. Calcular total convertido para real\n5. Extrato / Resumo detalhado\n0. Encerrar programa\nEscolha uma opção: ";
  const fresh=()=>({list:[],hist:[],ended:false,aw:null});
  const sum=t=>{let s=0;for(const c of S.list)if(c.t===t)s+=c.v;return s};

  let S=fresh(),steps=[],con=MENU,view=null,cur=null,tm=0;
  const u={op:"1",cur:"1",val:"",rcur:"2",wval:""};

  function P(tag,pt,en,out,nodes,hl,gone){
    steps.push({tag,pt,en,out:out||"",nodes:nodes||[],hl:hl||{},gone:gone||[],
      list:S.list.map(c=>({t:c.t,v:c.v})),hist:S.hist.slice()});
  }

  /* ---------- operações: espelham Principal, Cofrinho, RetiradaService e ExtratoService ---------- */
  function opAdd(t,txt){
    steps=[];
    const echo="1\n\n--- ADICIONAR MOEDA ---\n0. Voltar ao menu\n1. Real\n2. Dólar\n3. Euro\nSelecione a moeda: "+t+"\n";
    if(t==="0"){
      P("Principal","Opção 1, submenu: a escolha 0 volta ao menu principal.","Option 1, submenu: choice 0 goes back to the main menu.",echo+MENU,["main"]);
      return steps;
    }
    const v=parseNum(txt),c=C[t],ve=fmt2(v),nm=c.nome;
    P("Principal","Lê a moeda ("+K(t+" · "+nm)+") e o valor com "+K("nextDouble()")+": "+K(ve)+".",
      "Reads the currency ("+K(t+" · "+nm)+") and the amount with "+K("nextDouble()")+": "+K(ve)+".",
      echo+"Digite o valor: "+shown(txt)+"\n",["main"]);
    P("Moeda","Cria "+K("new "+c.cls+"("+ve+")")+", uma subclasse de "+K("Moeda")+" com o valor em atributo privado.",
      "Creates "+K("new "+c.cls+"("+ve+")")+", a subclass of "+K("Moeda")+" with the value in a private field.","",["moeda",c.k]);
    S.list.push({t,v});S.hist.push("+ "+ve+" ("+nm+")");
    P("Cofrinho",K("adicionar(m)")+": "+K("listaMoedas.add(m)")+" e "+K("registrar(\"+ "+ve+" ("+nm+")\")")+".",
      K("adicionar(m)")+": "+K("listaMoedas.add(m)")+" and "+K("registrar(\"+ "+ve+" ("+nm+")\")")+".",
      "Moeda adicionada com sucesso!\n"+MENU,["cof"],{new:[S.list.length-1]});
    return steps;
  }
  function opList(){
    steps=[];
    P("Principal","Lê a opção 3 e chama "+K("listagemMoedas()")+".","Reads option 3 and calls "+K("listagemMoedas()")+".","3\n",["main"]);
    if(!S.list.length){
      P("Cofrinho","A lista está vazia: avisa e volta ao menu.","The list is empty: it prints a notice and goes back to the menu.","O cofrinho está vazio!\n"+MENU,["cof"]);
      steps.say="O cofrinho está vazio!";return steps;
    }
    const a=fmt2(sum("1")),b=fmt2(sum("2")),c=fmt2(sum("3"));
    P("Cofrinho","Percorre a lista e soma cada tipo com "+K("instanceof")+". O Listar mostra só os subtotais.",
      "Walks the list and sums each type with "+K("instanceof")+". List shows only the subtotals.",
      "\n--- Totais Acumulados por Tipo de Moeda ---\nReais: Subtotal: R$ "+a+"\nDólares: Subtotal: US$ "+b+"\nEuros: Subtotal: € "+c+"\n"+MENU,["cof","R","D","E"],{});
    steps.say="Reais R$ "+a+". Dólares US$ "+b+". Euros € "+c+".";
    return steps;
  }
  function opTotal(){
    steps=[];
    P("Principal","Lê a opção 4 e chama "+K("totalConvertido()")+".","Reads option 4 and calls "+K("totalConvertido()")+".","4\n\n--- Conversão Total do Cofrinho ---\n",["main","cof"]);
    let total=0;
    const one=(c,i)=>K(C[c.t].cls+"("+fmt2(c.v)+").converter()")+" = "+fmt2(c.v)+" × "+fmt2(C[c.t].rate)+" = R$ "+fmt2(conv(c));
    S.list.forEach(c=>{total+=conv(c)});
    if(S.list.length&&S.list.length<=6){
      S.list.forEach((c,i)=>{const d=one(c,i);P("Moeda",d+" (polimorfismo)",d+" (polymorphism)","",["moeda",C[c.t].k],{act:[i]})});
    }else if(S.list.length){
      const d=S.list.length+" × "+K("converter()")+": cada subclasse aplica a sua taxa.";
      P("Moeda",d,S.list.length+" × "+K("converter()")+": each subclass applies its own rate.","",["moeda","R","D","E"]);
    }
    const t=fmt2(total);
    P("Principal","Soma os resultados de "+K("converter()")+" e imprime com duas casas.","Adds up the "+K("converter()")+" results and prints with two decimals.","Valor em Reais: R$ "+t+"\n"+MENU,["main","cof"]);
    steps.say="Valor em Reais: R$ "+t;
    return steps;
  }
  function opExtract(){
    steps=[];
    P("Principal","Lê a opção 5 e chama "+K("ExtratoService.gerarExtrato(cofrinho)")+".","Reads option 5 and calls "+K("ExtratoService.gerarExtrato(cofrinho)")+".","5\n",["main","ext"]);
    const mv=S.hist.length?S.hist.join("\n")+"\n":"Nenhuma movimentação registrada.\n";
    P("Extrato","Imprime o "+K("historico")+" na ordem em que foi registrado.","Prints the "+K("historico")+" in the order it was recorded.",
      "\n========== EXTRATO / RESUMO DO COFRINHO ==========\n\n--- MOVIMENTAÇÕES ---\n"+mv,["ext","cof"]);
    P("Extrato","Soma o saldo atual de cada tipo percorrendo "+K("getListaMoedas()")+".","Sums the current balance of each type through "+K("getListaMoedas()")+".",
      "\n--- SALDO ATUAL ---\nReais: R$ "+fmt2(sum("1"))+"\nDólares: US$ "+fmt2(sum("2"))+"\nEuros: € "+fmt2(sum("3"))+"\n",["ext","R","D","E"]);
    let total=0;S.list.forEach(c=>{total+=conv(c)});const t=fmt2(total);
    P("Extrato","Fecha com "+K("totalConvertido()")+".","Closes with "+K("totalConvertido()")+".","Total convertido: R$ "+t+"\n"+"=".repeat(50)+"\n"+MENU,["ext","cof"]);
    steps.say="Total convertido: R$ "+t;
    return steps;
  }
  function opQuit(){
    steps=[];S.ended=true;
    P("Principal","Opção 0: imprime a despedida e o laço "+K("do-while")+" termina.","Option 0: prints the goodbye and the "+K("do-while")+" loop ends.","0\nEncerrando o programa... Até logo!\n",["main"]);
    steps.say="Encerrando o programa... Até logo!";return steps;
  }
  const askPrompt=a=>"Saldo disponível em "+a.nome+": "+fmt2(a.saldo)+"\nQual valor deseja retirar em "+a.nome+"?: ";
  function opWithdrawStart(o){
    steps=[];
    const echo="2\n\n--- RETIRADA DE DINHEIRO ---\n0. Voltar ao menu\n1. Valor total (Esvaziar cofrinho)\n2. Real\n3. Dólar\n4. Euro\nSelecione uma opção: "+o+"\n";
    if(o==="0"){P("Retirada","Submenu de retirada: a opção 0 volta ao menu.","Withdrawal submenu: option 0 goes back to the menu.",echo+MENU,["main","ret"]);return steps}
    if(o==="1"){
      P("Retirada","Registra uma linha no "+K("historico")+" para cada moeda que ainda está na lista.","Records one "+K("historico")+" line for each coin still in the list.",echo,["ret","cof"],{});
      const old=S.list;
      old.forEach(c=>S.hist.push("- "+fmt2(c.v)+" ("+C[c.t].nome+")"));
      steps[0].hist=S.hist.slice();
      S.list=[];
      P("Retirada",K("lista.clear()")+": a lista fica vazia.",K("lista.clear()")+": the list becomes empty.","Cofrinho totalmente esvaziado!\n"+MENU,["ret","cof"],{},old.map(c=>({t:c.t,v:c.v})));
      steps.say="Cofrinho totalmente esvaziado!";return steps;
    }
    const t=String(Number(o)-1),c=C[t],saldo=sum(t);
    P("Retirada","Soma o saldo de "+K(c.cls)+" com "+K("isInstance")+": "+K(fmt2(saldo))+".","Sums the "+K(c.cls)+" balance with "+K("isInstance")+": "+K(fmt2(saldo))+".",echo,["ret",c.k]);
    if(saldo<=0){
      steps[steps.length-1].out+="Não há saldo em "+c.nome+" no cofrinho.\n"+MENU;
      steps.say="Não há saldo em "+c.nome+" no cofrinho.";return steps;
    }
    S.aw={t,nome:c.nome,saldo};
    steps[steps.length-1].out+=askPrompt(S.aw);
    steps.say="Saldo disponível em "+c.nome+": "+fmt2(saldo)+". Qual valor deseja retirar?";
    return steps;
  }
  function opWithdrawValue(txt){
    steps=[];
    const a=S.aw,v=parseNum(txt),c=C[a.t],ve=fmt2(v),echo=shown(txt)+"\n";
    if(v<=0){
      P("Retirada","Valor "+K(ve)+" não é maior que zero: pede de novo, sem voltar ao menu.","Amount "+K(ve)+" is not above zero: asks again without going back to the menu.",echo+"O valor da retirada deve ser maior que zero.\n\n"+askPrompt(a),["ret"]);
      steps.say="O valor da retirada deve ser maior que zero.";return steps;
    }
    if(v>a.saldo){
      P("Retirada","Valor "+K(ve)+" acima do saldo: pede de novo, sem voltar ao menu.","Amount "+K(ve)+" above the balance: asks again without going back to the menu.",echo+"Saldo insuficiente para essa retirada.\n\n"+askPrompt(a),["ret"]);
      steps.say="Saldo insuficiente para essa retirada.";return steps;
    }
    S.aw=null;
    P("Retirada","Valor "+K(ve)+" aceito (maior que zero e dentro do saldo). Retira por ordem de inserção (FIFO).","Amount "+K(ve)+" accepted (above zero and within the balance). Withdraws in insertion order (FIFO).",echo,["ret"]);
    let rest=v;
    for(let i=0;i<S.list.length&&rest>0.001;){
      const m=S.list[i];
      if(m.t!==a.t){i++;continue}
      const vm=m.v;
      if(vm<=rest+0.001){
        rest-=vm;S.list.splice(i,1);
        P("Retirada","Moeda "+K(c.cls+"("+fmt2(vm)+")")+" cabe na retirada: é removida inteira.","Coin "+K(c.cls+"("+fmt2(vm)+")")+" fits in the withdrawal: removed whole.","",["ret",c.k],{},[{t:m.t,v:vm}]);
      }else{
        m.v=vm-rest;rest=0;
        P("Retirada","Moeda "+K(c.cls+"("+fmt2(vm)+")")+" é maior que o restante: "+K("setValor")+" deixa "+K(fmt2(m.v))+".","Coin "+K(c.cls+"("+fmt2(vm)+")")+" is larger than what is left: "+K("setValor")+" leaves "+K(fmt2(m.v))+".","",["ret",c.k],{chg:[i]});
      }
    }
    S.hist.push("- "+ve+" ("+c.nome+")");
    const msg="Retirada de "+ve+" em "+c.nome+" realizada com sucesso!";
    P("Retirada","Registra "+K("- "+ve+" ("+c.nome+")")+" no histórico.","Records "+K("- "+ve+" ("+c.nome+")")+" in the history.",msg+"\n"+MENU,["ret","cof"]);
    steps.say=msg;return steps;
  }

  /* ---------- reprodução dos passos ---------- */
  const lastLine=o=>{const t=o.replace(MENU,"").trim().split("\n").filter(Boolean);return t[t.length-1]||""};
  const live=$("#cfLive");
  function say(m,l){live.lang=l||document.documentElement.lang;live.textContent="";requestAnimationFrame(()=>{live.textContent=m})}
  function applyStep(i){const s=cur.steps[i];con+=s.out;view=s;cur.n=i+1}
  function finish(){
    tm=0;
    const m=cur.steps.say||lastLine(cur.steps[cur.steps.length-1].out);
    renderAll(true);if(m&&!cur.silent)say(m,"pt-BR"); /* saída do programa Java: sempre em português */
  }
  function flush(){
    if(!tm)return;clearTimeout(tm);tm=0;
    while(cur.n<cur.steps.length)applyStep(cur.n);
    finish();
  }
  function tick(){
    if(cur.n>=cur.steps.length){finish();return}
    applyStep(cur.n);renderAll(false);
    tm=cur.n<cur.steps.length?setTimeout(tick,420):0;
    if(!tm)finish();
  }
  function play(st,opts){
    opts=opts||{};cur={steps:st,n:0,silent:!!opts.silent};
    if(reduce||opts.instant){st.forEach((s,i)=>applyStep(i));finish();return}
    tick();
  }
  function trimCon(){if(con.length>14000)con=con.slice(con.length-12000)}

  /* ---------- interface ---------- */
  function withFocus(fn){
    const a=document.activeElement;let q=null;
    if(a&&a!==document.body&&root.contains(a)&&a.dataset.f)q='[data-f="'+a.dataset.f+'"]';
    fn();
    if(q){const n=root.querySelector(q);if(n&&n!==document.activeElement)n.focus({preventScroll:true})}
  }
  const seg=(items,sel,attr,dis)=>items.map(([k,l])=>'<button type="button" data-f="'+attr+k+'" data-'+attr+'="'+k+'" aria-pressed="'+(k===sel)+'"'+(dis?" disabled":"")+">"+esc(l)+"</button>").join("");
  function renderMenu(){
    const dis=S.ended||!!S.aw;
    withFocus(()=>{$("#cfMenu").innerHTML=seg(["1","2","3","4","5","0"].map(k=>[k,tr("o"+k)]),u.op,"op",dis)});
  }
  function renderForm(focusVal){
    const f=$("#cfForm"),dis=S.ended;let h="";
    const go=(lab)=>'<button class="btn fill" type="button" data-f="go" id="cfGo"'+(dis?" disabled":"")+'>'+esc(lab)+"</button>";
    const inp=(id,v,lab,d)=>'<label class="bz-lab" for="'+id+'">'+esc(lab)+'</label><input class="cf-in" type="text" inputmode="decimal" autocomplete="off" maxlength="15" id="'+id+'" data-f="'+id+'" value="'+esc(v).replace(/"/g,"&quot;")+'"'+(d?" disabled":"")+">";
    if(S.aw){
      h='<p class="cf-q">'+esc(tr("bal")(S.aw.nome,fmt2(S.aw.saldo)))+"</p>"+inp("cfW",u.wval,tr("ask")(S.aw.nome),false)+'<div>'+go(tr("withdraw"))+"</div>";
    }else if(u.op==="1"){
      h='<span class="bz-lab">'+tr("lCur")+'</span><div class="bz-seg" role="group" aria-label="'+esc(tr("lCur"))+'">'+seg(["0","1","2","3"].map(k=>[k,tr("c"+k)]),u.cur,"cur",dis)+"</div>"+inp("cfV",u.val,tr("lVal"),dis||u.cur==="0")+"<div>"+go(tr("run"))+"</div>";
    }else if(u.op==="2"){
      h='<span class="bz-lab">'+tr("lOpt")+'</span><div class="bz-seg" role="group" aria-label="'+esc(tr("lOpt"))+'">'+seg(["0","1","2","3","4"].map(k=>[k,tr("r"+k)]),u.rcur,"rcur",dis)+"</div><div>"+go(tr("cont"))+"</div>";
    }else h="<div>"+go(tr("run")+" · "+tr("o"+u.op).split(" · ")[0])+"</div>";
    withFocus(()=>{f.innerHTML=h});
    if(focusVal){const n=$("#cfW");if(n)n.focus({preventScroll:true})}
    $("#cfMsg").textContent=S.ended?tr("ended"):(S.aw?tr("locked"):"");
  }
  function renderCon(){
    trimCon();
    const pre=$("#cfCon");pre.textContent=con.replace(/^\n/,"");pre.scrollTop=pre.scrollHeight;
  }
  function renderViz(){
    const v=view||{list:[],hist:[],hl:{},gone:[],nodes:[]};
    const hl=v.hl||{};
    const chip=(c,i,cls,idx)=>'<li class="cf-chip k'+c.t+" "+cls+'"><small>'+(idx===null?"removida":"["+i+"]")+"</small><b>"+C[c.t].cls+"</b><span>"+fmt2(c.v)+"</span></li>";
    let h=v.list.map((c,i)=>chip(c,i,((hl.new||[]).includes(i)?"new ":"")+((hl.chg||[]).includes(i)?"chg ":"")+((hl.act||[]).includes(i)?"act":""),i)).join("");
    h+=(v.gone||[]).map(c=>chip(c,0,"gone",null)).join("");
    if(!h)h='<li class="cf-emp">'+tr("empty")+"</li>";
    if(lg()==="en")h=h.replace(/removida/g,"removed");
    $("#cfList").innerHTML=h;
    $("#cfHist").innerHTML=v.hist.length?v.hist.map(x=>"<li>"+esc(x)+"</li>").join(""):'<li class="cf-emp">'+tr("none")+"</li>";
    root.querySelectorAll(".cf-viz .bz-n").forEach(n=>n.classList.toggle("on",(v.nodes||[]).includes(n.dataset.n)));
  }
  function renderSteps(){
    const ol=$("#cfSteps");
    if(!cur||!cur.n){ol.innerHTML='<li class="idle">'+esc(tr("idle"))+"</li>";return}
    const l=lg();
    ol.innerHTML=cur.steps.slice(0,cur.n).map((s,i)=>'<li class="'+(i===cur.n-1?"active":"done")+'"><span class="bz-tag">'+esc(s.tag)+"</span><span>"+s[l]+"</span></li>").join("");
  }
  function renderAll(withForm){
    renderCon();renderViz();renderSteps();renderMenu();
    if(withForm!==false)renderForm();
  }
  function texts(){
    live.lang=document.documentElement.lang;live.textContent="";
    root.querySelectorAll("[data-cf]").forEach(e=>{e.textContent=tr(e.dataset.cf)});
    root.querySelectorAll("[data-cfa]").forEach(e=>e.setAttribute("aria-label",tr(e.dataset.cfa)));
    renderAll(true);
  }

  /* ---------- ações ---------- */
  function bad(id){$("#cfMsg").textContent=tr("bad");const n=$("#"+id);if(n)n.focus()}
  function exec(){
    if(S.ended)return;
    flush();
    let st;const wasAw=!!S.aw;
    if(S.aw){
      if(isNaN(parseNum(u.wval))){bad("cfW");return}
      st=opWithdrawValue(u.wval);u.wval="";
    }else if(u.op==="1"){
      if(u.cur!=="0"&&isNaN(parseNum(u.val))){bad("cfV");return}
      st=opAdd(u.cur,u.val);if(u.cur!=="0")u.val="";
    }else if(u.op==="2")st=opWithdrawStart(u.rcur);
    else if(u.op==="3")st=opList();
    else if(u.op==="4")st=opTotal();
    else if(u.op==="5")st=opExtract();
    else st=opQuit();
    $("#cfMsg").textContent="";
    play(st);
    renderMenu();renderForm();
    if(S.ended)$("#cfReset").focus({preventScroll:true});
    else if(S.aw&&!wasAw){const n=$("#cfW");if(n)n.focus({preventScroll:true})}
  }
  function restart(){
    flush();clearTimeout(tm);tm=0;
    S=fresh();con=MENU;view=null;cur=null;u.val="";u.wval="";
    renderAll(true);
  }
  function example(){
    restart();
    const ex=[["1","6,00"],["1","4,00"],["2","15,00"],["3","7,00"]];
    let last;
    ex.forEach(e=>{last=opAdd(e[0],e[1]);cur={steps:last,n:0,silent:true};last.forEach((s,i)=>applyStep(i))});
    cur={steps:last,n:last.length,silent:true};
    renderAll(true);say(tr("ex"));
  }

  root.addEventListener("click",e=>{
    const b=e.target.closest("button");if(!b||!root.contains(b))return;
    const d=b.dataset;
    if(d.op!==undefined){if(!S.aw&&!S.ended){u.op=d.op;$("#cfMsg").textContent="";renderMenu();renderForm()}return}
    if(d.cur!==undefined){u.cur=d.cur;renderForm();return}
    if(d.rcur!==undefined){u.rcur=d.rcur;renderForm();return}
    if(b.id==="cfGo")exec();
    else if(b.id==="cfExample"){example()}
    else if(b.id==="cfReset"){restart();say(tr("rst"))}
  });
  root.addEventListener("input",e=>{
    if(e.target.id==="cfV")u.val=e.target.value;
    else if(e.target.id==="cfW")u.wval=e.target.value;
  });
  root.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&(e.target.id==="cfV"||e.target.id==="cfW")){e.preventDefault();exec()}
  });
  window.__cfLang=texts;
  texts();
  window.__cf={fmt2,S:()=>S,con:()=>con};
})();
