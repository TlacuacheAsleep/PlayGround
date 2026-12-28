const $ = s => document.querySelector(s);
const initial = {name:'Jugador Nuevo',house:'Aún sin asignar',year:1,level:1,xp:0,stats:{Magia:10,Estudio:10,Amistad:10,Coraje:10},diary:['Llegaste al castillo para comenzar tu aventura mágica.'],current:'inicio'};
let state = JSON.parse(localStorage.getItem('hogwartsLife')||'null') || structuredClone(initial);

const houses=[
 {name:'Casa Leona',short:'Leona',color:'#8b2e38',trait:'Coraje'},
 {name:'Casa Serpiente',short:'Serpiente',color:'#205944',trait:'Astucia'},
 {name:'Casa Corvina',short:'Corvina',color:'#31577d',trait:'Sabiduría'},
 {name:'Casa Tejón',short:'Tejón',color:'#a58a38',trait:'Lealtad'}
];

function save(){localStorage.setItem('hogwartsLife',JSON.stringify(state));renderAll()}
function addXP(n,text){state.xp+=n;if(state.xp>=100){state.xp-=100;state.level++;state.year=Math.min(7,state.level);text+=' ¡Subiste de nivel!'}toast(text);save()}
function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2200)}

function renderAll(){
 $('#characterName').textContent=state.name;$('#houseText').textContent=state.house;
 $('#yearLabel').textContent=state.year+'.º curso';$('#levelBadge').textContent='LV. '+state.level;
 $('#xpText').textContent=state.xp+' / 100';$('#xpBar').style.width=state.xp+'%';
 $('#statsList').innerHTML=Object.entries(state.stats).map(([k,v])=>`<div class="stat"><span>${k}</span><div class="stat-track"><div style="width:${Math.min(v,100)}%"></div></div><strong>${v}</strong></div>`).join('');
}

function welcome(){
 $('#pageTitle').textContent='Tu vida mágica';
 $('#viewRoot').innerHTML=`<div class="welcome-card"><h2>El tren te espera en el anden.</h2><p>Una carta sellada, una maleta nueva y un castillo lleno de secretos. Tu historia comienza ahora.</p><button class="gold-btn" id="startBtn">Comenzar aventura</button></div>`;
 $('#startBtn').onclick=sorting;
}

function sorting(){
 $('#pageTitle').textContent='Ceremonia de selección';
 $('#viewRoot').innerHTML=`<div class="scene"><h3>El Sombrero comienza a hablar</h3><p>Responde una sola vez. Tu elección revela el camino que seguirás.</p></div><div class="choices">
 ${[
 ['Me lanzo a ayudar','La valentía es una gran virtud.',0,'Coraje'],
 ['Busco entender qué pasó','La sabiduría ilumina la oscuridad.',1,'Estudio'],
 ['Protejo a mis amigos','La lealtad nunca abandona.',2,'Amistad'],
 ['Encuentro el camino más astuto','La ambición abre muchas puertas.',3,'Magia']
 ].map((x,i)=>`<button class="choice" data-i="${i}"><strong>${x[0]}</strong><span>${x[1]}</span></button>`).join('')}</div>`;
 document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;const h=houses[i];state.house=h.name;const key=['Coraje','Estudio','Amistad','Magia'][i];state.stats[key]+=12;state.name='Alex Riven';state.diary.unshift('El Sombrero te asignó a '+h.name+'.');addXP(20,'¡Has sido asignado a '+h.name+'!');life()});
}

const scenes=[
 {title:'Noche en la torre',text:'Una luz se mueve entre los libros de la biblioteca prohibida.',choices:[['Investigar de cerca','Siguiente el misterio',{'Magia':3,'Coraje':2},15],['Pedírselo a un profesor','Tomar el camino seguro',{'Estudio':4},10],['Ir a la cocina','Descansar con los amigos',{'Amistad':4},8]]},
 {title:'Clase de pociones',text:'Tu caldero empieza a emitir un color que no aparece en el libro.',choices:[['Añadir crisopa','Probar una mezcla audaz',{'Magia':4,'Estudio':1},14],['Seguir la receta exacta','Priorizar la precisión',{'Estudio':5},12],['Preguntar a tu compañero','Aprender en equipo',{'Amistad':4,'Estudio':1},10]]},
 {title:'Una ventana a los terrenos',text:'Hay huellas extrañas que terminan junto al bosque prohibido.',choices:[['Seguir las huellas','Enfrentar lo desconocido',{'Coraje':5},16],['Dibujar un mapa','Estudiar los detalles',{'Estudio':4,'Magia':1},12],['Avisar a tus amigos','Organizar una expedición',{'Amistad':4,'Coraje':1},11]]}
];

function life(){
 $('#pageTitle').textContent='Tu vida mágica';
 const s=scenes[(state.level-1)%scenes.length];
 $('#viewRoot').innerHTML=`<div class="scene"><h3>${s.title}</h3><p>${s.text}</p></div><div class="choices">${s.choices.map((c,i)=>`<button class="choice" data-i="${i}"><strong>${c[0]}</strong><span>${c[1]} · +${c[3]} XP</span></button>`).join('')}</div>`;
 document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{const c=s.choices[+b.dataset.i];Object.entries(c[2]).forEach(([k,v])=>state.stats[k]=Math.min(100,(state.stats[k]||10)+v));state.diary.unshift(c[0]+': '+s.title+'.');addXP(c[3],c[1]);life()});
}

function classesView(){
 $('#pageTitle').textContent='Tus clases';
 const classes=[['Encantamientos','Domina hechizos útiles y precisos','Magia'],['Pociones','Mezclas, ingredientes y concentración','Estudio'],['Defensa','Protege y responde ante amenazas','Coraje'],['Criaturas','Conoce a los seres del mundo mágico','Amistad']];
 $('#viewRoot').innerHTML=`<h2 class="section-title">Plan de estudios</h2><div class="class-grid">${classes.map((c,i)=>`<article class="class-card"><h3>${c[0]}</h3><p>${c[1]}</p><button data-i="${i}">Asistir a clase</button></article>`).join('')}</div>`;
 document.querySelectorAll('.class-card button').forEach(b=>b.onclick=()=>{const c=classes[+b.dataset.i];state.stats[c[2]]=Math.min(100,state.stats[c[2]]+3);state.diary.unshift('Asististe a la clase de '+c[0]+'.');addXP(12,'Aprendiste algo en '+c[0]);classesView()});
}
function diaryView(){
 $('#pageTitle').textContent='Diario';
 $('#viewRoot').innerHTML=`<h2 class="section-title">Tus recuerdos</h2>${state.diary.map((d,i)=>`<div class="diary-entry"><time>${i===0?'HOY':'RECIENTEMENTE'}</time><p>${d}</p></div>`).join('')}`;
}
function mapView(){
 $('#pageTitle').textContent='Mapa del castillo';
 $('#viewRoot').innerHTML=`<div class="castle-map"><span class="map-place" style="left:12%;top:22%">Gran Comedor</span><span class="map-place" style="left:62%;top:18%">Torre Astronómica</span><span class="map-place" style="left:14%;top:70%">Invernadero</span><span class="map-place" style="right:10%;top:65%">Bosque Prohibido</span></div>`;
}

function setView(view){document.querySelectorAll('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===view));({life,classes:classesView,diary:diaryView,map:mapView}[view]())}
document.querySelectorAll('.nav-btn').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('#crestButton').onclick=()=>setView('life');
$('#resetBtn').onclick=()=>{if(confirm('¿Quieres comenzar una nueva aventura?')){state=structuredClone(initial);save();welcome();}};
renderAll(); state.house==='Aún sin asignar'?welcome():life();
