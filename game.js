const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const initial={name:'Alex Riven',house:'',year:1,week:1,season:'Septiembre',level:1,reputation:0,health:100,energy:100,gold:20,stats:{Magia:12,Estudio:12,Amistad:12,Coraje:12},relationships:{Luna:25,Draco:10,Herma:20,Neville:18},diary:['Comenzaste tu primera semana en el mundo mágico.'],flags:[],graduation:false};
let state=JSON.parse(localStorage.getItem('hogwartsLifeV2')||'null')||structuredClone(initial);
const months=['Septiembre','Octubre','Noviembre','Diciembre','Enero','Febrero','Marzo','Abril','Mayo','Junio'];
const houses=[{name:'Leona',color:'#8b2e38',trait:'Coraje'},{name:'Serpiente',color:'#205944',trait:'Astucia'},{name:'Corvina',color:'#31577d',trait:'Sabiduría'},{name:'Tejón',color:'#a58a38',trait:'Lealtad'}];
const people=[['Luna','Luchadora y soñadora'],['Draco','Astuto y competitivo'],['Herma','Estudiosa y decidida'],['Neville','Gentil y valiente']];

function save(){localStorage.setItem('hogwartsLifeV2',JSON.stringify(state));renderAll()}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove('show'),2200)}
function addReputation(n){state.reputation+=n;if(state.reputation>=100){state.reputation-=100;state.level++;state.year=Math.min(7,state.level);state.health=100;toast('¡Ascendiste al '+state.year+'.º curso!')}else toast(n>=0?'Ganaste '+n+' reputación':'Perdiste '+Math.abs(n)+' reputación')}
function renderAll(){
 $('#characterName').textContent=state.name;$('#houseText').textContent=state.house?state.house+' · Hogwarts':'Aún sin asignar';
 $('#yearLabel').textContent=state.year+'.º curso';$('#levelBadge').textContent='LV. '+state.level;
 $('#weekLabel').textContent=state.season+' · Semana '+state.week;$('#healthValue').textContent=state.health;$('#energyValue').textContent=state.energy;$('#goldValue').textContent=state.gold;
 $('#xpText').textContent=state.reputation+' / 100';$('#xpBar').style.width=state.reputation+'%';
 $('#statsList').innerHTML=Object.entries(state.stats).map(([k,v])=>`<div class="stat"><span>${k}</span><div class="stat-track"><div style="width:${v}%"></div></div><strong>${v}</strong></div>`).join('');
}
function openModal(html){$('#modal').innerHTML=html;$('#modalBackdrop').classList.add('show')}
function closeModal(){ $('#modalBackdrop').classList.remove('show') }

function newGame(){
 openModal(`<h2>Comienza tu historia</h2><p>¿Cómo te llamas y qué lugar quieres ocupar en Hogwarts?</p><div class="fields"><input id="nameInput" placeholder="Nombre" value="Alex"><input id="surnameInput" placeholder="Apellido" value="Riven"></div><button class="gold-btn" id="createBtn">Entrar al castillo</button>`);
 $('#createBtn').onclick=()=>{state.name=($('#nameInput').value.trim()||'Alex')+' '+($('#surnameInput').value.trim()||'Riven');state.year=1;state.level=1;state.house='';closeModal();sorting()};
}
function sorting(){
 setActive('life');$('#pageTitle').textContent='Ceremonia de selección';
 $('#viewRoot').innerHTML=`<div class="view"><div class="event-card"><h2>El Sombrero Seleccionador</h2><p>Responde con sinceridad. El castillo observará tu decisión.</p></div><div class="choices">${[
 ['Defender a alguien','Ante el peligro, actúas sin dudar',0,'Coraje'],['Resolver el acertijo','Prefieres comprender antes que actuar',1,'Estudio'],['Ayudar al grupo','La amistad vale más que la gloria',2,'Amistad'],['Tomar la ventaja','Encuentras la solución que otros pasan por alto',3,'Magia']].map((c,i)=>`<button class="choice" data-i="${i}"><strong>${c[0]}</strong><span>${c[1]}</span></button>`).join('')}</div></div>`;
 $$('.choice').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,h=houses[i],key=['Coraje','Estudio','Amistad','Magia'][i];state.house=h.name;state.stats[key]+=8;state.diary.unshift('El Sombrero te asignó a '+h.name+'.');closeModal();addReputation(15);save();life()})
}

const events=[
 {title:'Noche en la biblioteca',text:'Un tomo antiguo se abre por sí solo y sus páginas susurran tu nombre.',choices:[['Leer el hechizo','Arriesgarte a investigar',{'Magia':3,'Coraje':1},14,2],['Anotar el incidente','Buscar una explicación segura',{'Estudio':4},10,1],['Cerrar el libro','Salir y pedir ayuda',{'Amistad':2},6,0]]},
 {title:'La clase de pociones',text:'Tu compañero volcó un ingrediente extraño sobre el caldero.',choices:[['Usar tu contrahechizo','Intentar salvar la mezcla',{'Magia':4},16,3],['Seguir la receta','Ajustar la dosis con cuidado',{'Estudio':4},12,1],['Pedir ayuda','Convertir el error en trabajo de equipo',{'Amistad':3,'Estudio':1},9,0]]},
 {title:'Huellas junto al lago',text:'Al amanecer aparecen rastros enormes en el barro. Nadie ha visto al autor.',choices:[['Seguirlas solo','Te atrae el riesgo',{'Coraje':4,'Magia':1},17,4],['Investigar las huellas','Tomar notas y compararlas',{'Estudio':4},13,1],['Convocar a tus amigos','Prefieres descubrirlo acompañado',{'Amistad':4},11,2]]},
 {title:'El examen sorpresa',text:'El profesor llega con pergaminos sellados y solo veinte minutos disponibles.',choices:[['Demostrar lo aprendido','Responder todo sin mirar atrás',{'Estudio':4},15,1],['Usar tus sentidos mágicos','Buscar una solución creativa',{'Magia':4},13,2],['Ayudar al compañero','Ganas puntos de amistad',{'Amistad':4},10,3]]},
 {title:'Mercadillo de Hogsmeade',text:'Una tienda ofrece un objeto que parece demasiado valioso para su precio.',choices:[['Comprar el objeto','Gasta 8 galeones',{'Magia':3},12,-8],['Negociar con el vendedor','Podría salir bien',{'Amistad':2,'Estudio':1},8,-3],['Ahorrar el dinero','Mirar el catálogo de la tienda',{'Estudio':1},5,5]]}
];

function advance(){
 if(state.energy<15){toast('Estás agotado: descansa primero');return}
 state.week++;state.energy=Math.max(10,state.energy-8);
 if(state.week>4){state.week=1;const i=(state.year-1)%10;state.season=months[(months.indexOf(state.season)+1)%months.length];if(state.season==='Septiembre'){}}
 const r=events[Math.floor(Math.random()*events.length)];life(r);
}
function life(custom){
 setActive('life');$('#pageTitle').textContent='Tu vida mágica';
 if(state.health<=0){state.health=100;state.year=Math.max(1,state.year-1);toast('Tras una recuperación larga, vuelves un curso atrás')}
 const e=custom||events[(state.year+state.week)%events.length];
 $('#viewRoot').innerHTML=`<div class="view"><div class="day-head"><div><h2>${state.season} · Semana ${state.week}</h2><p>${state.year}.º curso · Hogar: ${state.house||'Sin asignar'}</p></div><button class="advance-btn" id="advanceBtn">Avanzar semana</button></div><div class="event-card"><h2>${e.title}</h2><p>${e.text}</p></div><div class="choices">${e.choices.map((c,i)=>`<button class="choice" data-i="${i}"><strong>${c[0]}</strong><span>${c[1]} · ${c[3]>'0'?'+'+c[3]:c[3]} reputación</span></button>`).join('')}</div><div class="quick-row"><button class="quick" id="rest"><b>Descansar</b>+25 energía</button><button class="quick" id="meal"><b>Comer</b>+15 salud</button><button class="quick" id="letter"><b>Escribir carta</b>+amistad</button></div></div>`;
 $('#advanceBtn').onclick=advance;
 $$('.choice').forEach(b=>b.onclick=()=>{const c=e.choices[+b.dataset.i];Object.entries(c[2]).forEach(([k,v])=>state.stats[k]=Math.min(100,(state.stats[k]||10)+v));state.gold=Math.max(0,state.gold+c[4]);state.health=Math.max(0,state.health-(c[3]>=15?2:0));state.diary.unshift(c[0]+': '+e.title+'.');addReputation(c[3]);save();advance()});
 $('#rest').onclick=()=>{state.energy=Math.min(100,state.energy+25);state.diary.unshift('Descansaste en tu sala común.');save();toast('Recuperaste energía')};
 $('#meal').onclick=()=>{state.health=Math.min(100,state.health+15);state.diary.unshift('Disfrutaste una cena en el Gran Comedor.');save();toast('Recuperaste salud')};
 $('#letter').onclick=()=>{if(state.gold<2){toast('Necesitas 2 galeones');return}state.gold-=2;state.relationships.Luna+=3;state.diary.unshift('Escribiste una carta a Luna.');save();toast('Tu amistad con Luna creció')};
}

function classesView(){setActive('classes');$('#pageTitle').textContent='Estudio';const cs=[['Encantamientos','Controla hechizos útiles','Magia'],['Pociones','Mezclas e ingredientes','Estudio'],['Defensa oscura','Protege y responde','Coraje'],['Criaturas mágicas','Cuidado y conocimiento','Amistad']];$('#viewRoot').innerHTML=`<div class="view"><h2 class="section-title">Plan de estudios</h2><div class="class-grid">${cs.map((c,i)=>`<article class="class-card"><h3>${c[0]}</h3><p>${c[1]}</p><button data-i="${i}">Asistir · −10 energía</button></article>`).join('')}</div></div>`;$$('.class-card button').forEach(b=>b.onclick=()=>{const c=cs[+b.dataset.i];if(state.energy<10){toast('Necesitas descansar');return}state.energy-=10;state.stats[c[2]]=Math.min(100,state.stats[c[2]]+4);state.reputation=Math.min(100,state.reputation+8);state.diary.unshift('Aprobaste otra clase de '+c[0]+'.');save();toast('Progresaste en '+c[0])})}
function relationshipsView(){setActive('relationships');$('#pageTitle').textContent='Vida social';$('#viewRoot').innerHTML=`<div class="view"><h2 class="section-title">Amigos y rivales</h2><div class="people-grid">${people.map((p,i)=>`<article class="person-card"><div class="avatar">${p[0][0]}</div><div><h3>${p[0]}</h3><p>${p[1]}</p><div class="relationship-bar"><div style="width:${state.relationships[p[0]]}%"></div></div><button data-i="${i}">Socializar</button></div></article>`).join('')}</div></div>`;$$('.person-card button').forEach(b=>b.onclick=()=>{const p=people[+b.dataset.i][0];if(state.energy<5){toast('Necesitas descansar');return}state.energy-=5;state.relationships[p]=Math.min(100,state.relationships[p]+5);state.diary.unshift('Pasaste tiempo con '+p+'.');save();toast('Relación con '+p+': '+state.relationships[p])})}
function diaryView(){setActive('diary');$('#pageTitle').textContent='Diario';$('#viewRoot').innerHTML=`<div class="view"><h2 class="section-title">Tus recuerdos</h2>${state.diary.map((d,i)=>`<div class="diary-entry"><time>${i===0?'HOY':'RECIENTEMENTE'}</time><p>${d}</p></div>`).join('')}</div>`}
function mapView(){setActive('map');$('#pageTitle').textContent='Mapa del castillo';$('#viewRoot').innerHTML=`<div class="view castle-map"><span class="map-place" style="left:10%;top:18%">Gran Comedor</span><span class="map-place" style="left:62%;top:14%">Astronomía</span><span class="map-place" style="left:12%;top:70%">Invernadero</span><span class="map-place" style="right:8%;top:66%">Bosque Prohibido</span></div>`}
function setActive(v){$$('.nav-btn').forEach(b=>b.classList.toggle('active',b.dataset.view===v))}
$$('.nav-btn').forEach(b=>b.onclick=()=>({life,classes:classesView,relationships:relationshipsView,diary:diaryView,map:mapView}[b.dataset.view]()));
$('#crestButton').onclick=()=>life();$('#resetBtn').onclick=()=>{if(confirm('¿Comenzar una nueva vida mágica?')){state=structuredClone(initial);save();newGame()}};
$('#modalBackdrop').onclick=e=>{if(e.target.id==='modalBackdrop')closeModal()};
renderAll();if(!state.house)newGame();else life();