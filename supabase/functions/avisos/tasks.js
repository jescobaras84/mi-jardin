// Cálculo equivalente a la PWA; comprobado con pruebas de paridad.
export function dueTasks(state, date){
var S=state;
function pad(n){return (n<10?"0":"")+n;}
function iso(d){return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());}
function today(){return date;}
function parse(s){var p=(s||today()).split("-");return new Date(+p[0],+p[1]-1,+p[2]);}
function addDays(s,n){var d=parse(s);d.setDate(d.getDate()+n);return iso(d);}
function diff(a,b){return Math.round((parse(a)-parse(b))/86400000);}
function plantLog(id){return S.log.filter(function(l){return l.plantId===id;}).sort(function(a,b){return a.d<b.d?1:a.d>b.d?-1:(b.t||0)-(a.t||0);});}
function lastOf(id,kind){var l=plantLog(id).filter(function(x){return x.kind===kind;});return l[0]||null;}

function tasksFor(p){
  var out=[];
  if(p.type==="hidro"){
    var lm=lastOf(p.id,"medicion"), ls=lastOf(p.id,"solucion");
    out.push({kind:"medicion",label:"Medir pH y EC",due:addDays(lm?lm.d:p.created,p.check||3)});
    out.push({kind:"solucion",label:"Cambiar solución nutritiva",due:addDays(ls?ls.d:(p.lastSol||p.created),p.sol||14)});
  }else{
    var la=lastOf(p.id,"agua"), lf=lastOf(p.id,"abono");
    var lh=lastOf(p.id,"humeda"),dueA=addDays(la?la.d:(p.lastWater||p.created),p.water||3);
    // «Tierra húmeda»: si es posterior al último riego, el riego se corre unos días sin anotar un riego.
    if(lh&&(!la||lh.d>la.d||(lh.d===la.d&&(lh.t||0)>(la.t||0))))dueA=addDays(lh.d,lh.dias||2);
    out.push({kind:"agua",label:"Regar",due:dueA});
    out.push({kind:"abono",label:"Abonar",due:addDays(lf?lf.d:(p.lastFeed||p.created),p.feed||21)});
  }
  (p.reminders||[]).forEach(function(r){
    var l=plantLog(p.id).filter(function(x){return x.kind==="rem"&&x.remId===r.id;})[0];
    out.push({kind:"rem",remId:r.id,icon:r.icon||"🔔",label:r.label,due:addDays(l?l.d:(r.start||p.created),r.every)});
  });
  var tr=p.treatment;
  if(tr&&tr.active){
    tr.steps.forEach(function(st){if(!st.done)out.push({kind:"trat",stepId:st.id,icon:st.icon||"💊",label:st.action,due:addDays(tr.start,st.day),sev:tr.sev,prio:tr.priority});});
    var lph=photosOf(p).slice(-1)[0],base=lph&&lph.d>tr.start?lph.d:tr.start;
    out.push({kind:"control",icon:"📸",label:"Foto de control",due:addDays(base,tr.followup||5),sev:tr.sev,prio:tr.priority});
  }else{
    var li=plantLog(p.id).filter(function(l){return l.kind==="inspeccion"||l.kind==="foto"||l.kind==="salud";})[0];
    out.push({kind:"inspeccion",icon:"🔍",label:"Inspección preventiva",due:addDays(li?li.d:(p.created||today()),7)});
  }
  out.forEach(function(t){t.p=p;t.days=diff(t.due,today());});
  return out;
}
function timeline(p){
  var t=plantLog(p.id).filter(function(l){return (l.kind==="foto"||l.kind==="salud"||(l.kind==="nota"&&l.thumb));});
  var hasFirst=t.some(function(l){return l.first;});
  if(p.thumb&&!hasFirst&&!t.some(function(l){return l.thumb===p.thumb;}))t.push({id:"_ini",d:p.created||today(),t:0,kind:"foto",thumb:p.thumb,photoId:p.photoId,title:"Foto inicial",first:true});
  return t.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.t||0)-(b.t||0);});
}
function photosOf(p){return timeline(p).filter(function(l){return l.thumb;});}

return S.plants.flatMap(tasksFor).filter(t=>t.due<=date);
}
