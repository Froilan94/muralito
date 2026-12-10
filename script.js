const MISSIONS = [
  {title:"Los gastos, en orden y a tiempo",description:"Reflejo de gastos por departamento en la fecha pactada: el día 10 de cada mes.",photo:"assets/froi.png",who:"Froi",key:"EL",hint:"La primera pieza es el artículo que acompaña a la palabra «muralito».",hash:"737fdab9cd604c4018fb1bc5bbfffb38d9179609fa2306242a47a73d28a7183e"},
  {title:"Auditoría institucional finalizada",description:"Auditoría institucional finalizada y sin errores o inconsistencias materiales que impidan su funcionamiento.",photo:"assets/mer.png",who:"Mer",key:"MURA",hint:"Busca las primeras cuatro letras de la palabra «muralito».",hash:"fd9184b13125fce57f23ad9e97e7a338395381e619722d3c6a8e6d4654429a5d"},
  {title:"Cumplimiento del 100%",description:"Informe de cumplimiento de la Ley contra el Lavado de Dinero y Financiamiento al Terrorismo con 100% de cumplimiento.",photo:"assets/yoly.png",who:"Yoly",key:"LITO",hint:"Completa la palabra «mura...».",hash:"411c73d595b9b9045a0bf0d6adbd0912c2273eb8174d6b12668cbfc387551483"},
  {title:"Mundo Renovado, auditado a fondo",description:"Auditoría a fondo de Mundo Renovado sin errores o inconsistencias materiales.",photo:"assets/cris.png",who:"Cris",key:"ESTA",hint:"Une el verbo «estar» con el demostrativo que indica ubicación: «...».",hash:"26e5772df8421cc4f34a94d38eed35a2e6dc7e73ace7035e669fe89ea1244801"},
  {title:"Manuales actualizados y socializados",description:"Manuales actualizados y socializados con el personal.",photo:"assets/equipo.png",who:"TEAM",key:"BAJO",hint:"Una preposición que indica que algo se encuentra en una posición inferior.",hash:"28fb966b60f8c1d739bb8a8aefa00f016bfc13a988c41664d6ad06b6642b8239"},
  {title:"Un equipo que hace que todo suceda",description:"Detrás de cada resultado hay coordinación, compromiso y trabajo compartido. Este logro es de todo el equipo.",photo:"assets/equipo.png",who:"TEAM",key:"ELARBOL",acceptedKeys:["ARBOL","ELARBOL"],hint:"El lugar navideño donde brillan las luces, las esferas y la estrella.",hash:"4f64222cc607abf459ff884fb1032e0135b5e5a3f0febf048e6f6be8008d62a5"}
];
const FRAGMENTS=["EL","MURA","LITO","ESTA","BAJO","ELARBOL"];
const FINAL_HASH="4a4d92020a8665560e3f0a1841086e4a719760a3491f9effb01cbb0b17f457a7";
const FINAL_MESSAGE="¡El Muralito de Logros está escondido debajo del árbol de Navidad de la oficina!";
const BURLAS=["¡No me atraparás!","Ese Muralito de Logros ahora es mío 😏","¿Buscas algo? ¡Sigue intentando!","Las cuentas no cuadran sin mí","¡Atrápame si puedes!","¡Qué equipo tan distraído!"];
const $=id=>document.getElementById(id);
const normalize=value=>value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]/g,"");
async function digest(value){const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(normalize(value)));return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,"0")).join("");}

// El progreso vive solo en memoria: al recargar la página, todo empieza de cero.
let progress={};
try{localStorage.removeItem("grinchLogrosProgress");}catch(e){} // limpia el progreso que quedó guardado de la versión anterior
let currentScreen="intro", currentMission=0, bubbleTimer;
const screenEls={intro:document.querySelector('[data-screen="intro"]'),mission:document.querySelector('[data-screen="mission"]'),final:document.querySelector('[data-screen="final"]'),reveal:document.querySelector('[data-screen="reveal"]')};
function done(i){return Boolean(progress[i]);}
function countDone(){return MISSIONS.filter((_,i)=>done(i)).length;}
function showScreen(name){
  Object.entries(screenEls).forEach(([key,el])=>el.classList.toggle("active",key===name));
  currentScreen=name;updateNav();
  if(name==="mission")renderMission(currentMission);
  moveGrinch();
}
function navPosition(){if(currentScreen==="intro")return 0;if(currentScreen==="mission")return currentMission+1;if(currentScreen==="final")return 7;return 8;}
function updateNav(){
  $("prevBtn").disabled=currentScreen==="intro";
  $("nextBtn").disabled=currentScreen==="reveal"||(currentScreen==="mission"&&!done(currentMission))||(currentScreen==="final");
  $("nextBtn").textContent=currentScreen==="mission"&&currentMission===MISSIONS.length-1?"Desafío final →":"Siguiente →";
  const names=["INTRODUCCIÓN",...MISSIONS.map((_,i)=>`MISIÓN 0${i+1}`),"DESAFÍO FINAL","REVELACIÓN"];
  $("navLabel").textContent=names[navPosition()];
  $("dots").innerHTML=Array.from({length:9},(_,i)=>`<span class="dot ${i===navPosition()?"active":""} ${i>0&&i<=6&&done(i-1)?"done":""}"></span>`).join("");
}
function renderMission(i){
  const m=MISSIONS[i];
  $("missionEyebrow").textContent=`MISIÓN 0${i+1} · ${m.who}`;
  $("missionTitle").textContent=m.title;
  $("missionHint").textContent=m.hint;
  $("missionPhoto").src=m.photo;
  $("missionPhoto").alt=`Ilustración de ${m.who}`;
  $("photoCaption").textContent=m.who;
  $("missionStatus").textContent="";
  $("missionAnswer").value="";
  $("missionForm").classList.toggle("hidden",done(i));
  $("achievement").classList.toggle("hidden",!done(i));
  $("continueBtn").classList.toggle("hidden",!done(i));
  if(done(i))showAchievement(i);
}
function showAchievement(i){
  $("achievementDescription").textContent=MISSIONS[i].description;
  $("pieceLabel").textContent=`PIEZA 0${i+1}`;
  $("pieceValue").textContent=progress[i]||FRAGMENTS[i];
  $("continueBtn").textContent=i===MISSIONS.length-1?"Ir al desafío final →":"Siguiente misión →";
}
async function unlockMission(answer){
  const typed=normalize(answer);
  const mission=MISSIONS[currentMission];
  const accepted=[mission.key,...(mission.acceptedKeys||[])].map(normalize);
  if(accepted.includes(typed)){
    progress[currentMission]=FRAGMENTS[currentMission];
    renderMission(currentMission);updateNav();
    $("missionStatus").textContent="¡Expediente recuperado! El Grinch no lo vio venir.";
    talk("¡Me descubrieron! ¡Esto no se queda así!");
    fleeGrinch();
  }else{
    $("missionStatus").textContent="¡Ja, ja! Esa clave no es correcta. — El Grinch";
    const form=$("missionForm");form.classList.remove("shake");void form.offsetWidth;form.classList.add("shake");
    talk("¡Esa no era! Je, je...");
  }
}
$("missionForm").addEventListener("submit",e=>{e.preventDefault();unlockMission($("missionAnswer").value.trim());});
$("startBtn").addEventListener("click",()=>{currentMission=0;showScreen("mission");});
$("continueBtn").addEventListener("click",()=>{
  if(currentMission<MISSIONS.length-1){currentMission++;showScreen("mission");}
  else{renderTiles();showScreen("final");}
});
$("prevBtn").addEventListener("click",()=>{
  if(currentScreen==="mission"){
    if(currentMission===0)showScreen("intro");
    else{currentMission--;showScreen("mission");}
  }else if(currentScreen==="final"){currentMission=MISSIONS.length-1;showScreen("mission");}
  else if(currentScreen==="reveal")showScreen("final");
});
$("nextBtn").addEventListener("click",()=>{
  if(currentScreen==="mission"&&done(currentMission)){
    if(currentMission<MISSIONS.length-1){currentMission++;showScreen("mission");}
    else{renderTiles();showScreen("final");}
  }
});
$("homeLink").addEventListener("click",e=>{e.preventDefault();showScreen("intro");});
$("finalForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if(countDone()!==MISSIONS.length){$("finalStatus").textContent="Todavía faltan misiones por completar.";return;}
  if(await digest($("finalAnswer").value)===FINAL_HASH){
    $("finalStatus").textContent="";$("revealLocation").textContent=FINAL_MESSAGE;showScreen("reveal");
    $("roamer").classList.add("gone");talk("¡Noooo! ¡Encontraron el Muralito de Logros!");
  }else{$("finalStatus").textContent="Ese mensaje no es correcto. Junta las seis piezas en el orden de las misiones.";talk("Frío, frío...");}
});
function renderTiles(){
  $("tiles").innerHTML=FRAGMENTS.map((_,i)=>`<div class="tile ${done(i)?"filled":""}">${done(i)?(progress[i]||FRAGMENTS[i]):"?"}</div>`).join("");
}
function moveGrinch(){
  const g=$("roamer");if(g.classList.contains("gone"))g.classList.remove("gone");
  g.style.left=(6+Math.random()*78)+"%";g.style.top=(18+Math.random()*67)+"%";
  g.classList.remove("hop");void g.offsetWidth;g.classList.add("hop");
  if(Math.random()>.45)setTimeout(()=>talk(BURLAS[Math.floor(Math.random()*BURLAS.length)]),550);
}
function talk(message){
  const b=$("roamerBubble");b.textContent=message;b.classList.add("show");
  clearTimeout(bubbleTimer);bubbleTimer=setTimeout(()=>b.classList.remove("show"),2300);
}
function fleeGrinch(){const g=$("roamer");g.classList.add("gone");setTimeout(()=>g.classList.remove("gone"),1700);}
$("roamer").addEventListener("click",()=>{moveGrinch();talk(BURLAS[Math.floor(Math.random()*BURLAS.length)]);});
$("roamer").addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();moveGrinch();talk(BURLAS[Math.floor(Math.random()*BURLAS.length)]);}});
setInterval(()=>{if(!document.hidden&&Math.random()<.5)moveGrinch();},6500);
renderTiles();updateNav();
