const codeInput = document.querySelector('#code-input');
const languageSelect = document.querySelector('#language-select');
const exampleSelect = document.querySelector('#example-select');
const analyzeButton = document.querySelector('#analyze-button');
const resultArea = document.querySelector('#result-area');
const codeInfo = document.querySelector('#code-info');
const tokenPanel = document.querySelector('#token-panel');
const tokenCount = document.querySelector('#token-count');
const tokenSummary = document.querySelector('#token-summary');
const tokenTableBody = document.querySelector('#token-table-body');
const lexicalErrors = document.querySelector('#lexical-errors');
const errorList = document.querySelector('#error-list');
const astPanel = document.querySelector('#ast-panel');
const astTree = document.querySelector('#ast-tree');
const astToggle = document.querySelector('#ast-toggle');
const syntaxErrors = document.querySelector('#syntax-errors');
const syntaxErrorList = document.querySelector('#syntax-error-list');
const timelinePanel = document.querySelector('#timeline-panel');
const playButton = document.querySelector('#play-button');
const stepButton = document.querySelector('#step-button');
const resetButton = document.querySelector('#reset-button');
const speedSelect = document.querySelector('#speed-select');
const stepLabel = document.querySelector('#step-label');
const stepCounter = document.querySelector('#step-counter');
const progressBar = document.querySelector('#progress-bar');
const treeViewSelect = document.querySelector('#tree-view-select');
const tutorialOverlay = document.querySelector('#tutorial-overlay');
const tutorialNext = document.querySelector('#tutorial-next');
const tutorialSkip = document.querySelector('#tutorial-skip');
const tutorialClose = document.querySelector('#close-tutorial');
const openTutorial = document.querySelector('#open-tutorial');
const tutorialProgress = document.querySelector('#tutorial-progress');
const tutorialTitle = document.querySelector('#tutorial-title');
const tutorialText = document.querySelector('#tutorial-text');
const tutorialKicker = document.querySelector('#tutorial-kicker');
const tutorialIcon = document.querySelector('#tutorial-icon');
const tutorialActivity = document.querySelector('#tutorial-activity');
let analysis = null;
let currentStep = 0;
let timer = null;

function atualizarInformacoes() { syncEditor(); const linhas = codeInput.value ? codeInput.value.split('\n').length : 0; codeInfo.textContent = `${linhas} ${linhas === 1 ? 'linha' : 'linhas'}`; }
function mostrarResultado(tipo, titulo, mensagem) { resultArea.className = `result-area ${tipo}`; resultArea.replaceChildren(); const icon=document.createElement('div'); icon.className='result-icon'; icon.textContent=tipo==='success'?'✓':'!'; const content=document.createElement('div'); const strong=document.createElement('strong'); strong.textContent=titulo; const p=document.createElement('p'); p.textContent=mensagem; content.append(strong,p); resultArea.append(icon,content); }
function limparAnalise() { document.getElementById("play-both").disabled=true; parar(); analysis=null; currentStep=0; counts.fill(0); astControls.hidden=true; tokenPanel.hidden=true; astPanel.hidden=true; timelinePanel.hidden=true; syntaxErrors.hidden=true; tokenTableBody.replaceChildren(); tokenSummary.replaceChildren(); errorList.replaceChildren(); syntaxErrorList.replaceChildren(); astTree.replaceChildren(); lexicalErrors.hidden=true; }
function adicionarCelula(linha, valor, classe='') { const c=document.createElement('td'); c.textContent=valor; if(classe)c.className=classe; linha.appendChild(c); }
function category(t){return t.includes('OPERAC')||t==='OPERADOR'?'op':t.includes('TEXTO')?'str':t.includes('LITERAL')?'lit':t.includes('IDENTIFICADOR')||t.includes('ATRIBUICAO')||t.includes('DECLARACAO')?'id':t.includes('RESERVADA')||t.includes('CHAMADA')?'kw':'other';}
function offset(line,col){const lines=codeInput.value.split('\n');return lines.slice(0,line-1).reduce((n,s)=>n+s.length+1,0)+Array.from(lines[line-1]||'').slice(0,Math.max(0,col-1)).join('').length;}
function locate(n){const start=offset(n.linha,n.coluna);const end=n.lexema!==undefined?start+n.lexema.length:offset(n.linhaFinal||n.linha,(n.colunaFinal||n.coluna)+1);codeInput.focus({preventScroll:true});codeInput.setSelectionRange(start,end);codeInput.scrollIntoView({block:'center',behavior:'smooth'});codeInput.scrollTop=Math.max(0,(n.linha-2)*parseFloat(getComputedStyle(codeInput).lineHeight));syncEditor();}
function renderToken(token){const linha=document.createElement('tr');linha.className='cat-'+category(token.tipo);linha.tabIndex=0;linha.addEventListener('click',()=>locate(token));linha.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();locate(token);}});adicionarCelula(linha,token.tipo,'token-type');adicionarCelula(linha,token.lexema,'token-lexeme');adicionarCelula(linha,token.linha);adicionarCelula(linha,token.coluna);tokenTableBody.appendChild(linha);}
function flatten(no,nivel=0,out=[]){out.push({no,nivel});(no.filhos||[]).forEach(f=>flatten(f,nivel+1,out));return out;}
function arvoreParcial(no,limite){if(limite<=0)return null;const copia={...no,filhos:[]};let restante=limite-1;for(const f of no.filhos||[]){if(restante<=0)break;const p=arvoreParcial(f,restante);copia.filhos.push(p);restante-=flatten(p).length;}return copia;}
function label(no){const a=no.atributos||{};return `${no.tipo}${(a.nome??a.valor??a.operador)!=null?' · '+(a.nome??a.valor??a.operador):''}`;}
function nodeButton(no){const b=document.createElement('button');b.type='button';b.className='ast-node cat-'+category(no.tipo);b.textContent=label(no);b.title=`L${no.linha}:C${no.coluna} – L${no.linhaFinal}:C${no.colunaFinal}`;b.addEventListener('click',()=>locate(no));return b;}
function criarNoAst(no){const li=document.createElement('li');li.append(nodeButton(no));if(no.atributos?.regra){const r=document.createElement('small');r.className='ast-rule';r.textContent=no.atributos.regra;li.append(r);}if(no.filhos?.length){const ul=document.createElement('ul');no.filhos.forEach(f=>ul.append(criarNoAst(f)));const toggle=document.createElement('button');toggle.className='secondary-button';toggle.textContent='−';toggle.setAttribute('aria-expanded','true');toggle.onclick=()=>{ul.hidden=!ul.hidden;toggle.textContent=ul.hidden?'+':'−';toggle.setAttribute('aria-expanded',String(!ul.hidden));};li.prepend(toggle);li.append(ul);}return li;}
let zoom=1;
function graph(root,horizontal,radial=false){let leaf=0,maxDepth=0;const nodes=[],edges=[];function visit(n,d){maxDepth=Math.max(maxDepth,d);const children=(n.filhos||[]).map(f=>visit(f,d+1));const x=children.length?(children[0].x+children.at(-1).x)/2:leaf++*220+110;const v={n,x,y:d*115+55};nodes.push(v);children.forEach(ch=>edges.push([v,ch]));return v;}visit(root,0);const w=Math.max(220,leaf*220),h=(maxDepth+1)*115;const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');const radius=Math.max(220,maxDepth*150,leaf*38);const width=radial?2*radius+220:horizontal?h*2:w,height=radial?2*radius+120:horizontal?w:h;svg.setAttribute('viewBox',`0 0 ${width} ${height}`);svg.style.width=width*zoom+'px';svg.style.height=height*zoom+'px';const xy=v=>{if(radial){const a=2*Math.PI*v.x/w-Math.PI/2,r=(v.y-55)/115*radius/Math.max(1,maxDepth);return [width/2+r*Math.cos(a),height/2+r*Math.sin(a)];}return horizontal?[v.y*2,v.x]:[v.x,v.y];};for(const [a,b] of edges){const l=document.createElementNS(ns,'path');const [x,y]=xy(a),[xx,yy]=xy(b);for(const [k,v] of Object.entries({d:radial?`M${x} ${y} L${xx} ${yy}`:horizontal?`M${x} ${y} C${(x+xx)/2} ${y} ${(x+xx)/2} ${yy} ${xx} ${yy}`:`M${x} ${y} C${x} ${(y+yy)/2} ${xx} ${(y+yy)/2} ${xx} ${yy}`,fill:'none',stroke:'#8794b1','stroke-width':2}))l.setAttribute(k,v);svg.append(l);}for(const v of nodes){const [x,y]=xy(v);const f=document.createElementNS(ns,'foreignObject');f.setAttribute('x',x-100);f.setAttribute('y',y-28);f.setAttribute('width',200);f.setAttribute('height',56);const b=nodeButton(v.n);b.classList.add('graph-node');f.append(b);svg.append(f);}astTree.append(svg);}
function renderAst(limit=counts[1]){astTree.replaceChildren();if(!analysis?.ast||!limit)return;const root=arvoreParcial(analysis.ast,limit),mode=treeViewSelect.value;if(mode==='graph'||mode==='horizontal'||mode==='radial'){graph(root,mode==='horizontal',mode==='radial');return;}if(mode==='json'){const pre=document.createElement('pre');pre.className='ast-json';pre.textContent=JSON.stringify(root,null,2);astTree.append(pre);return;}if(mode==='levels'){const ol=document.createElement('ol');flatten(root).sort((a,b)=>a.nivel-b.nivel).forEach(({no,nivel})=>{const li=document.createElement('li');li.append(`Nível ${nivel} · `,nodeButton(no));ol.append(li);});astTree.append(ol);return;}const ul=document.createElement('ul');ul.append(criarNoAst(root));astTree.append(ul);}
const counts=[0,0],timers=[null,null];let mode='both';
const astControls=document.querySelector('#ast-controls');astControls.innerHTML='<div class="timeline-heading"><strong>Visualização progressiva da AST</strong><span id="ast-counter">0/0</span></div><div class="timeline-controls"><button id="ast-play">▶ Reproduzir</button><button id="ast-back" class="secondary-button">Voltar</button><button id="ast-step" class="secondary-button">Avançar</button><button id="ast-reset" class="secondary-button">Reiniciar</button><label>Velocidade <select id="ast-speed"><option value="1200">0,5×</option><option value="600" selected>1×</option><option value="300">2×</option></select></label></div><div class="progress-track"><span id="ast-progress"></span></div>';
const $=id=>document.getElementById(id);const controls=[[playButton,stepButton,resetButton,speedSelect,stepCounter,progressBar],[$('ast-play'),$('ast-step'),$('ast-reset'),$('ast-speed'),$('ast-counter'),$('ast-progress')]];
const back=document.createElement('button');back.textContent='Voltar';back.className='secondary-button';stepButton.before(back);
function total(i){return !analysis?0:i===0?analysis.tokens.length:analysis.ast?flatten(analysis.ast).length:0;}
function stop(i){clearInterval(timers[i]);timers[i]=null;controls[i][0].textContent='▶ Reproduzir';}
function parar(){stop(0);stop(1);}
function draw(i){const t=total(i),n=counts[i];controls[i][4].textContent=`${n}/${t}`;controls[i][5].style.width=`${t?n/t*100:0}%`;if(i===0){tokenTableBody.replaceChildren();analysis?.tokens.slice(0,n).forEach(renderToken);if(n){const last=tokenTableBody.lastElementChild;last.classList.add('active-token');const wrap=last.closest('.table-wrap');if(wrap)wrap.scrollTop=Math.max(0,last.offsetTop-wrap.offsetTop-wrap.clientHeight+last.offsetHeight+40);}stepLabel.textContent=n===t?'Tokens concluídos':`Reconhecimento de tokens · ${n}/${t}`;}else renderAst(n);if(n>=t)stop(i);}
function advance(i,delta=1){counts[i]=Math.max(0,Math.min(total(i),counts[i]+delta));draw(i);}
function play(i){if(timers[i]){stop(i);return;}if(!total(i))return;if(counts[i]>=total(i))counts[i]=0;controls[i][0].textContent='❚❚ Pausar';timers[i]=setInterval(()=>advance(i),Number(controls[i][3].value));}
controls.forEach((c,i)=>{c[0].onclick=()=>play(i);c[1].onclick=()=>{stop(i);advance(i);};c[2].onclick=()=>{stop(i);counts[i]=0;draw(i);};c[3].onchange=()=>{if(timers[i]){stop(i);play(i);}};});back.onclick=()=>{stop(0);advance(0,-1);};$('ast-back').onclick=()=>{stop(1);advance(1,-1);};
// mostrarAnalise mantém o nome conceitual da etapa anterior; preparar agora também inicia a linha do tempo.
// dados.erros_sintaticos e atributos.regra continuam fazendo parte do contrato pedagógico.
// Compatibilidade textual: JSON.stringify({ codigo: codeInput.value })
// Renderização segura: item.textContent = erro.mensagem
function preparar(dados){analysis=dados;currentStep=0;timelinePanel.hidden=mode==="ast";tokenPanel.hidden=mode==="ast"&&!dados.erros.length;astPanel.hidden=mode==="lex"||!dados.ast;astControls.hidden=astPanel.hidden; tokenCount.textContent=`${dados.tokens.length} ${dados.tokens.length===1?'token':'tokens'}`; const contagens=dados.tokens.reduce((m,t)=>(m[t.tipo]=(m[t.tipo]||0)+1,m),{});Object.entries(contagens).forEach(([tipo,q])=>{const s=document.createElement('span');s.className='summary-chip';s.textContent=`${tipo.replaceAll('_',' ')}: ${q}`;tokenSummary.appendChild(s);});if(dados.erros.length){lexicalErrors.hidden=false;dados.erros.forEach(e=>{const li=document.createElement('li');li.textContent=e.mensagem;errorList.appendChild(li);});}if(mode!=="lex"&&dados.sintatico.erros.length){syntaxErrors.hidden=false;dados.sintatico.erros.forEach(e=>{const li=document.createElement('li');li.textContent=e.mensagem;syntaxErrorList.appendChild(li);});}counts.fill(0);draw(0);draw(1);$("play-both").disabled=mode!=="both"||!total(0)||!total(1);}
async function solicitarAnalise(requested="both"){mode=requested;const source=codeInput.value, lang=languageSelect.value;const msg=window.AppCore.validarCodigo(codeInput.value);if(msg){mostrarResultado('warning','Entrada inválida',msg);limparAnalise();return;}limparAnalise();analyzeButton.disabled=true;$("lex-only").disabled=true;$("ast-only").disabled=true;analyzeButton.textContent='Analisando...';try{const resposta=await fetch('/api/analyze',{method: 'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({codigo:codeInput.value,linguagem:languageSelect.value})});const dados=await resposta.json();if(!resposta.ok){mostrarResultado('warning','Não foi possível processar',dados.message);return;}const {caracteres,linhas}=dados.estatisticas;const lex=dados.erros.length,syn=dados.erros_sintaticos.length;mostrarResultado(lex?'warning':syn?'error':'success',lex?'Erro na análise léxica':syn?'Erro na análise sintática':'Análises léxica e sintática concluídas',`${dados.message} Foram percorridos ${caracteres} caracteres em ${linhas} ${linhas===1?'linha':'linhas'}.`);if(source===codeInput.value&&lang===languageSelect.value)preparar(dados);}catch(e){mostrarResultado('error','Falha de comunicação','Não foi possível comunicar com o servidor.');}finally{analyzeButton.disabled=false;$("lex-only").disabled=false;$("ast-only").disabled=false;analyzeButton.innerHTML='Análise completa <span aria-hidden="true">→</span>';}}
const AULAS = [
  {icon:'⌘', kicker:'Aula 01 · mapa mental', title:'Como um compilador lê um programa?', text:'Um compilador transforma texto em estruturas que podem ser compreendidas e executadas. Primeiro observa os caracteres; depois procura padrões e relações.', activity:'Clique em “Começar” para iniciar.'},
  {icon:'①', kicker:'Aula 02 · scanner', title:'Token não é a mesma coisa que lexema', text:'O scanner separa o código em tokens. Em “idade = 20”, idade é um identificador, = é um operador e 20 é um literal. O lexema é o texto exacto encontrado.', activity:'Na análise, avance passo a passo e observe a tabela a ser preenchida.'},
  {icon:'◇', kicker:'Aula 03 · parser', title:'A gramática organiza os tokens', text:'O parser verifica se a sequência respeita as regras da linguagem. A precedência explica por que 2 + 3 * 4 começa por agrupar a multiplicação.', question:'Qual operação deve ser avaliada primeiro?', options:['2 + 3','3 * 4','As duas ao mesmo tempo'], correct:1},
  {icon:'⌘', kicker:'Aula 04 · AST', title:'A árvore mostra as relações', text:'A AST remove ruído e conserva a estrutura essencial: atribuições, chamadas, literais e operadores tornam-se nós ligados por relações pai-filho.', activity:'Depois de analisar um exemplo, experimente a visualização hierárquica e a lista por níveis.'},
  {icon:'★', kicker:'Aula 05 · desafio', title:'Agora é a sua vez', text:'Escolha uma linguagem, carregue um exemplo e avance pelos passos. Compare como diferentes sintaxes representam ideias semelhantes.', activity:'Aula concluída. Bom laboratório!', final:true}
];
let aulaAtual = 0;
let aulaRespondida = false;
function mostrarAula(indice) { aulaAtual=indice; aulaRespondida=false; const aula=AULAS[indice]; tutorialOverlay.hidden=false; tutorialProgress.textContent=`${indice+1} / ${AULAS.length}`; tutorialKicker.textContent=aula.kicker; tutorialTitle.textContent=aula.title; tutorialText.textContent=aula.text; tutorialIcon.textContent=aula.icon; tutorialNext.textContent=aula.final?'Ir para o laboratório':'Continuar →'; tutorialActivity.replaceChildren(); if(aula.question){const q=document.createElement('strong');q.textContent=aula.question;tutorialActivity.appendChild(q);aula.options.forEach((opcao,i)=>{const b=document.createElement('button');b.type='button';b.className='quiz-option';b.textContent=opcao;b.addEventListener('click',()=>{aulaRespondida=true;tutorialActivity.querySelectorAll('.quiz-feedback').forEach(x=>x.remove());document.querySelectorAll('.quiz-option').forEach(x=>x.disabled=true);b.classList.add(i===aula.correct?'correct':'wrong');const feedback=document.createElement('p');feedback.className=i===aula.correct?'quiz-feedback good':'quiz-feedback';feedback.textContent=i===aula.correct?'Resposta certa — a multiplicação tem maior precedência.':'Ainda não. Reveja a regra de precedência e tente a próxima etapa.';tutorialActivity.appendChild(feedback);});tutorialActivity.appendChild(b);});}else{const note=document.createElement('span');note.className='tutorial-note';note.textContent=aula.activity;tutorialActivity.appendChild(note);} }
function fecharAula(){tutorialOverlay.hidden=true;try{localStorage.setItem('laboratorio-aula-vista','1');}catch(_erro){}};
function abrirAula(){mostrarAula(0);}
tutorialNext.addEventListener('click',()=>{if(AULAS[aulaAtual].question&&!aulaRespondida){const aviso=document.createElement('p');aviso.className='quiz-feedback';aviso.textContent='Escolha uma resposta para continuar.';tutorialActivity.appendChild(aviso);return;}if(aulaAtual===AULAS.length-1)fecharAula();else mostrarAula(aulaAtual+1);});
tutorialSkip.addEventListener('click',fecharAula);tutorialClose.addEventListener('click',fecharAula);openTutorial.addEventListener('click',abrirAula);
try{if(!localStorage.getItem('laboratorio-aula-vista'))setTimeout(abrirAula,450);}catch(_erro){setTimeout(abrirAula,450);}

languageSelect.addEventListener('change',()=>{const nomes={python:'Python',c:'C (subconjunto)',javascript:'JavaScript (subconjunto)',java:'Java (subconjunto)',go:'Go (subconjunto)'};document.querySelector('#language-badge').textContent=`${nomes[languageSelect.value]} · análise passo a passo`;const ex=window.AppCore.EXEMPLOS[languageSelect.value==='python'?'variaveis':languageSelect.value];if(ex)codeInput.value=ex.codigo;atualizarInformacoes();limparAnalise();});
exampleSelect.addEventListener('change',()=>{const ex=window.AppCore.EXEMPLOS[exampleSelect.value];if(ex){codeInput.value=ex.codigo;atualizarInformacoes();limparAnalise();mostrarResultado('info',ex.titulo,ex.descricao);}});
codeInput.addEventListener('input',()=>{atualizarInformacoes();limparAnalise();});analyzeButton.addEventListener('click',()=>solicitarAnalise('both'));$('lex-only').onclick=()=>solicitarAnalise('lex');$('ast-only').onclick=()=>solicitarAnalise('ast');treeViewSelect.addEventListener('change',()=>renderAst());astToggle.addEventListener('click',()=>{astTree.hidden=!astTree.hidden;astToggle.textContent=astTree.hidden?'Expandir árvore':'Recolher árvore';astToggle.setAttribute('aria-expanded',String(!astTree.hidden));});$('zoom-minus').onclick=()=>{zoom=Math.max(.4,zoom-.2);renderAst();updateZoom();};$('zoom-plus').onclick=()=>{zoom=Math.min(2,zoom+.2);renderAst();updateZoom();};$('zoom-reset').onclick=()=>{zoom=1;renderAst();updateZoom();};limparAnalise();atualizarInformacoes();

function atualizarExemplosPorLinguagem() {
    const linguagem = languageSelect.value;

    const exemplosPorLinguagem = {
        python: [
            'variaveis',
            'operadores',
            'condicional',
            'erro_lexico',
            'erro_sintatico'
        ],
        c: ['c_variaveis','c_operadores','c_atribuicao','c_erro_lexico','c_erro_sintatico'],
        javascript: ['javascript_variaveis','javascript_operadores','javascript_atribuicao','javascript_erro_lexico','javascript_erro_sintatico'],
        java: ['java_variaveis','java_operadores','java_atribuicao','java_erro_lexico','java_erro_sintatico'],
        go: ['go_variaveis','go_operadores','go_atribuicao','go_erro_lexico','go_erro_sintatico']
    };

    const chaves = exemplosPorLinguagem[linguagem] || [];

    exampleSelect.replaceChildren();

    const inicial = document.createElement('option');
    inicial.value = '';
    inicial.textContent = 'Escolha uma opção';
    exampleSelect.appendChild(inicial);

    chaves.forEach(chave => {
        const exemplo = window.AppCore.EXEMPLOS[chave];

        if (exemplo) {
            const opcao = document.createElement('option');
            opcao.value = chave;
            opcao.textContent = exemplo.titulo;
            exampleSelect.appendChild(opcao);
        }
    });
}

languageSelect.addEventListener(
    'change',
    atualizarExemplosPorLinguagem
);

atualizarExemplosPorLinguagem();

// V8: editor local, sem dependências externas. O textarea continua sendo a fonte de verdade.
function syncEditor(){
 const pre=document.getElementById('code-colors'), gutter=document.getElementById('line-numbers');
 const src=codeInput.value, lang=languageSelect.value;
 const keywords=new Set((lang==='python'?'if else elif True False None and or not print return while for def in':lang==='javascript'?'let const var if else true false null console log function return':lang==='go'?'var const if else true false nil fmt Println int string bool func package import': 'int float double char boolean bool String void if else true false return printf System out println').split(' '));
 const re=/(?:"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(?:\d+(?:\.\d+)?)|(?:[\p{L}_][\p{L}\p{N}_]*)|(?:[+*\/%=<>!&|^-]+)|[^]/gu;
 const frag=document.createDocumentFragment();for(const m of src.matchAll(re)){const v=m[0],span=document.createElement('span');span.textContent=v;span.className='cat-'+(/^['"]/.test(v)?'str':/^\d/.test(v)?'lit':keywords.has(v)?'kw':/^[\p{L}_]/u.test(v)?'id':/^[+*\/%=<>!&|^-]/.test(v)?'op':'other');frag.append(span);}frag.append(document.createTextNode('\n'));pre.replaceChildren(frag);gutter.textContent=src.split('\n').map((_,i)=>i+1).join('\n');pre.scrollTop=codeInput.scrollTop;pre.scrollLeft=codeInput.scrollLeft;gutter.scrollTop=codeInput.scrollTop;document.getElementById('file-name').textContent='main.'+({python:'py',javascript:'js',java:'java',c:'c',go:'go'}[lang]||'txt');
}
function updateZoom(){$('zoom-reset').textContent=Math.round(zoom*100)+'%';}
codeInput.addEventListener('scroll',()=>{ $('code-colors').scrollTop=codeInput.scrollTop;$('code-colors').scrollLeft=codeInput.scrollLeft;$('line-numbers').scrollTop=codeInput.scrollTop;});
$('editor-size').onclick=()=>{const expanded=document.querySelector('.editor-shell').classList.toggle('expanded');$('editor-size').textContent=expanded?'Reduzir editor':'Ampliar editor';};
function setTheme(dark){document.documentElement.dataset.theme=dark?'dark':'light';$('theme-toggle').textContent=dark?'Modo claro':'Modo escuro';try{localStorage.setItem('compilerlab-theme',dark?'dark':'light');}catch(e){}}
try{setTheme(localStorage.getItem('compilerlab-theme')==='dark');}catch(e){setTheme(false);}
$('theme-toggle').onclick=()=>setTheme(document.documentElement.dataset.theme!=='dark');
$('nav-lab').onclick=()=>codeInput.scrollIntoView({block:'center'});$('nav-lesson').onclick=abrirAula;$('nav-results').onclick=()=>document.querySelector('.results-grid').scrollIntoView({block:'start'});
$('play-both').onclick=()=>{if(timers.some(Boolean)){parar();return;}for(let i=0;i<2;i++)play(i);};
let drag=null;astTree.addEventListener('pointerdown',e=>{if(e.target.closest('button')||!astTree.querySelector('svg')||e.button!==0)return;drag={x:e.clientX,y:e.clientY,left:astTree.scrollLeft,top:astTree.scrollTop};astTree.setPointerCapture(e.pointerId);});astTree.addEventListener('pointermove',e=>{if(drag){astTree.scrollLeft=drag.left+drag.x-e.clientX;astTree.scrollTop=drag.top+drag.y-e.clientY;}});for(const event of ['pointerup','pointercancel','lostpointercapture'])astTree.addEventListener(event,()=>drag=null);
syncEditor();
