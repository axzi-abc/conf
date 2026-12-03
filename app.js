(() => {
  const $ = (id) => document.getElementById(id);
  const keys = {name:"mezhdu-name",start:"mezhdu-start",end:"mezhdu-end",theme:"mezhdu-theme"};
  const pad = (n) => String(n).padStart(2,"0");
  const iso = (d) => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const parse = (s) => { if(!s)return null; const [y,m,d]=s.split("-").map(Number); return new Date(y,m-1,d); };
  const day = 86400000;
  const today = new Date(); today.setHours(0,0,0,0);
  const defaults = {name:"Наш особенный момент",start:iso(today),end:iso(new Date(today.getFullYear(),today.getMonth(),today.getDate()+30))};
  const saved = (k,fallback) => localStorage.getItem(k) || fallback;
  $("nameInput").value = saved(keys.name,defaults.name);
  $("startInput").value = saved(keys.start,defaults.start);
  $("endInput").value = saved(keys.end,defaults.end);
  if(localStorage.getItem(keys.theme)==="light") document.body.classList.add("light");
  const dateFmt = new Intl.DateTimeFormat("ru-RU",{day:"numeric",month:"long",year:"numeric"});
  function render(){
    const name = $("nameInput").value.trim() || "Ваш отсчёт";
    const start = parse($("startInput").value), end = parse($("endInput").value);
    $("periodName").textContent = name;
    if(!start || !end || end <= start){
      $("hint").textContent = "Дата окончания должна быть позже даты начала.";
      $("hint").classList.add("error");
      $("progressFill").style.width="0%"; $("percent").textContent="—";
      $("daysCaption").textContent="Проверьте даты";
      $("elapsed").textContent="—"; $("remaining").textContent="—"; $("total").textContent="—";
      $("startLabel").textContent=start?dateFmt.format(start):"—"; $("endLabel").textContent=end?dateFmt.format(end):"—";
      return;
    }
    $("hint").textContent="Изменения сохраняются автоматически на этом устройстве.";
    $("hint").classList.remove("error");
    const total = Math.round((end-start)/day);
    const elapsedRaw = Math.floor((today-start)/day);
    const elapsed = Math.max(0,Math.min(total,elapsedRaw));
    const remaining = Math.max(0,total-elapsed);
    const pct = Math.max(0,Math.min(100,Math.round((today-start)/ (end-start)*100)));
    $("percent").textContent=pct+"%";
    $("progressFill").style.width=pct+"%";
    $("daysCaption").textContent=elapsed+" из "+total+" дней";
    $("elapsed").textContent=elapsed.toLocaleString("ru-RU");
    $("remaining").textContent=remaining.toLocaleString("ru-RU");
    $("total").textContent=total.toLocaleString("ru-RU");
    $("startLabel").textContent=dateFmt.format(start);
    $("endLabel").textContent=dateFmt.format(end);
    $("periodLabel").textContent=today<start?"ОТСЧЁТ ДО НАЧАЛА":today>=end?"ПЕРИОД ЗАВЕРШЁН":"ВАШ ОТСЧЁТ";
  }
  ["nameInput","startInput","endInput"].forEach(id=>$(id).addEventListener("input",()=>{
    localStorage.setItem(keys.name,$("nameInput").value);
    localStorage.setItem(keys.start,$("startInput").value);
    localStorage.setItem(keys.end,$("endInput").value);
    render();
  }));
  $("themeToggle").addEventListener("click",()=>{
    document.body.classList.toggle("light");
    localStorage.setItem(keys.theme,document.body.classList.contains("light")?"light":"dark");
  });
  $("resetButton").addEventListener("click",()=>{
    $("nameInput").value=defaults.name;$("startInput").value=defaults.start;$("endInput").value=defaults.end;
    localStorage.removeItem(keys.name);localStorage.removeItem(keys.start);localStorage.removeItem(keys.end);render();
  });
  $("shareButton").addEventListener("click",async()=>{
    const text = $("periodName").textContent+" — "+$("percent").textContent+" завершено. "+$("startLabel").textContent+" → "+$("endLabel").textContent;
    try{if(navigator.share) await navigator.share({title:"Между",text,url:location.href});else if(navigator.clipboard){await navigator.clipboard.writeText(text+" "+location.href);$("shareButton").textContent="Скопировано ✓";setTimeout(()=>$("shareButton").textContent="Поделиться ↗",1800);}}
    catch(e){}
  });
  render();
  if("serviceWorker" in navigator && location.protocol!=="file:") window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
})();