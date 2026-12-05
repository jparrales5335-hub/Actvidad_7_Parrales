const STORAGE_KEY = "studyflow_tasks_v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
const views = ["home","tasks","about"];
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks));render();}
function showView(name){
  views.forEach(v=>document.getElementById(v+"View").classList.toggle("d-none",v!==name));
  document.querySelectorAll("[data-view]").forEach(b=>{
    const active=b.dataset.view===name;
    if(b.classList.contains("nav-link")){b.classList.toggle("active",active);if(active)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");}
  });
  const heading=document.querySelector("#"+name+"View h1");
  if(heading) heading.setAttribute("tabindex","-1"),heading.focus();
  const nav=document.getElementById("mainNav");
  if(nav.classList.contains("show") && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(nav).hide();
}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
document.getElementById("themeToggle").addEventListener("click",e=>{
  const active=document.body.classList.toggle("dark");
  e.currentTarget.setAttribute("aria-pressed",String(active));
  e.currentTarget.textContent=active?"☀ Usar tema claro":"◐ Cambiar tema";
});
function escapeHTML(value){return value.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function taskMarkup(t){
 return `<article class="task-row ${t.done?"task-done":""}"><div><div class="task-title">${escapeHTML(t.name)}</div><div class="task-meta">Entrega: ${escapeHTML(t.date)} · <span class="priority">Prioridad ${escapeHTML(t.priority)}</span></div></div><div class="task-actions"><button class="btn btn-sm btn-outline-primary" data-action="toggle" data-id="${t.id}" aria-label="${t.done?"Marcar pendiente":"Marcar completada"}: ${escapeHTML(t.name)}">${t.done?"Reabrir":"Completar"}</button><button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${t.id}" aria-label="Eliminar tarea: ${escapeHTML(t.name)}">Eliminar</button></div></article>`;
}
function render(){
 const done=tasks.filter(t=>t.done).length;
 document.getElementById("totalCount").textContent=tasks.length;
 document.getElementById("doneCount").textContent=done;
 document.getElementById("pendingCount").textContent=tasks.length-done;
 const recent=[...tasks].sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 document.getElementById("recentTasks").innerHTML=recent.length?recent.map(taskMarkup).join(""):'<p class="muted mb-0">Todavía no hay tareas. Agrega tu primera actividad.</p>';
 const filter=document.getElementById("filterTasks").value;
 const shown=tasks.filter(t=>filter==="all"||(filter==="done"&&t.done)||(filter==="pending"&&!t.done)).sort((a,b)=>a.date.localeCompare(b.date));
 document.getElementById("allTasks").innerHTML=shown.length?shown.map(taskMarkup).join(""):'<p class="muted mb-0">No hay tareas para mostrar.</p>';
}
document.getElementById("taskForm").addEventListener("submit",e=>{
 e.preventDefault();
 const name=document.getElementById("taskName"),date=document.getElementById("taskDate"),msg=document.getElementById("formMessage");
 name.classList.toggle("is-invalid",!name.value.trim());date.classList.toggle("is-invalid",!date.value);
 if(!name.value.trim()||!date.value){msg.textContent="Revisa los campos señalados antes de guardar.";(!name.value.trim()?name:date).focus();return;}
 tasks.push({id:Date.now().toString(),name:name.value.trim(),date:date.value,priority:document.getElementById("taskPriority").value,done:false});
 save();e.target.reset();msg.textContent="¡Tarea guardada correctamente!";name.focus();
});
document.getElementById("taskName").addEventListener("input",e=>{if(e.target.value.trim())e.target.classList.remove("is-invalid")});
document.getElementById("taskDate").addEventListener("change",e=>{if(e.target.value)e.target.classList.remove("is-invalid")});
document.getElementById("filterTasks").addEventListener("change",render);
document.addEventListener("click",e=>{
 const b=e.target.closest("button[data-action]");if(!b)return;
 const id=b.dataset.id;
 if(b.dataset.action==="toggle"){const t=tasks.find(x=>x.id===id);if(t)t.done=!t.done;}
 if(b.dataset.action==="delete"){tasks=tasks.filter(x=>x.id!==id);}
 save();
});
render();
