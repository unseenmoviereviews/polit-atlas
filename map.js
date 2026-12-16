function mapHTML(){return `<div class="glass split"><div><h2>Карта взглядов</h2>${filters()}<div id="plot" class="map"></div><p class="compact">${own?'<b style="color:#ad4600">● Вы</b>　':''}<b style="color:#00669e">● Группа</b>　<span id="total"></span></p><label><input type="checkbox" style="width:auto" checked onchange="showPeople=this.checked;draw()"> Исторические ориентиры</label><p class="compact">Центр — 0. Каждая клетка равна одной единице. При совпадении нескольких точек число участников видно в подсказке.</p><div id="roster"></div></div><div id="legend"><h3>Как читать карту</h3><p class="compact">Чем левее, тем больше роль общественного сектора. Правее — больше доверия рынку. Выше — больше личной свободы, ниже — больше полномочий у власти.</p><p class="compact">Портреты — условные авторские оценки по отдельным решениям. Эти люди не проходили опрос. Близость точек не означает совпадения всех взглядов. Нажмите на портрет для разбора. Полоса у Панкхёрст означает, что её экономическая позиция здесь не определена.</p><div id="bioList">${bioList()}</div></div></div>`}
function pos(x,y){return 'left:'+(50+x*5)+'%;top:'+(50-y*5)+'%'}
function focusBio(i){let d=$('#d'+i);d.open=true;d.scrollIntoView({block:'center',behavior:'smooth'})}
function draw(){
if(!$('#plot'))return
let html='<em>Личная свобода</em><em>Контроль</em><em>Регулирование</em><em>Рынок</em>'
if(showPeople)people.forEach(([name,,,x,y],i)=>{if(!fits(i))return;if(x==null)html+='<div class="band"></div>';html+='<button title="'+name+'" class="dot face" style="'+pos(x??-3,y)+';background:url(p'+i+'.jpg) center 22%/cover" aria-label="'+name+'" onclick="focusBio('+i+')"></button>'})
let bins={}
for(let [x,y] of group){let k=[x,y];bins[k]=(bins[k]||0)+1}
$('#roster').innerHTML=group.length?'<h3 style="margin-top:20px">Участники на карте</h3>'+group.map(([x,y,name],i)=>'<div style="border-bottom:1px solid #bcd7e5;padding:7px 0;overflow-wrap:anywhere">'+(name||'Без подписи № '+(i+1))+' · X '+x+'　Y '+y+'</div>').join(''):''
for(let p in bins){let [x,y]=p.split(',').map(Number);html+='<span class="dot" style="'+pos(x,y)+';z-index:2" title="Участников: '+bins[p]+' · '+p+'"></span>'}
if(own)html+='<span class="dot me" style="'+pos(...own)+'" title="Ваш результат"></span>'
$('#plot').innerHTML=html;$('#total').textContent='Точек группы — '+group.length

}
function publication(){
 return '<div style="margin:12px 0 28px;padding:16px;border:1px solid #75b9dd;background:#fff9;border-radius:16px">'+action('Опубликовать на карте группы','showPublish()')+'<p class="compact" style="margin-top:10px">Публикация добровольная. Сначала выберите, показывать ли имя. Ваш балл и ответы остаются на устройстве.</p><div id="panel" '+(invited?'':'hidden')+'><div id="room" aria-live="polite"></div><div id="manual">'+joinForm()+'</div></div></div>'
}
function joinForm(){return '<form onsubmit="event.preventDefault();joinCode()"><label>Вставьте ссылку или код комнаты от преподавателя<input required id="code" autocomplete="off" placeholder="Ссылка или код комнаты"></label><p class="compact">Преподаватель открывает «Карта группы» и оставляет вкладку открытой. При подключении через WebRTC ведущему может быть виден сетевой адрес.</p>'+action('Подключиться к группе','event.preventDefault();joinCode()','')+'</form>'}
function showPublish(){
 $('#panel').hidden=false
 if($('#code'))$('#code').focus()
 else $('#room').scrollIntoView({block:'center',behavior:'smooth'})
}
let target=roomId,timer,attempt=0
function joinCode(){target=$('#code').value.trim().split('#').pop();if(/^[a-z0-9-]{12,64}$/i.test(target)){connect(false)}else $('#room').textContent='Проверьте код комнаты.'}
function teacher(){isHost=true;render(3,`<div class="glass"><h2>Занятие в группе</h2><p>Оставьте эту вкладку открытой. Передайте ссылку только своей группе. Любой получивший ссылку может посмотреть карту и добавить точку. Студенты видят все опубликованные точки. Каждый выбирает, подписать свою точку или оставить её без имени. Баллы и ответы остаются у студента. Карта существует до закрытия или обновления вкладки ведущего.</p><div id="invite"></div>${action('Закрыть комнату и вернуться','location.reload()','')}</div>${mapHTML()}`);draw();connect(true)}
function valid(p){return Array.isArray(p)&&(p.length===2||p.length===3&&typeof p[2]==="string"&&/^[\p{L}\p{M} ’'‑-]{0,81}$/u.test(p[2]))&&p.slice(0,2).every(x=>Number.isInteger(x)&&Math.abs(x)<=10)}
function broadcast(){group=Array.from(points.values());draw();for(let c of peers)if(c.open)c.send(group)}
function leave(){attempt++;clearTimeout(timer);let previous=peer;peer=null;if(previous)previous.destroy();published=false;group=[];showPeople=true;conn=null}
function connect(host){
leave();let run=attempt;if(!host){$('#panel').hidden=false;$('#manual').innerHTML='';draw()}let box=$(host?'#invite':'#room');box.innerHTML='<p>Подключение к комнате…</p>'
function fail(){if(!box.isConnected||run!==attempt)return;clearTimeout(timer);if(!host){$('#manual').innerHTML=joinForm();$('#code').value=target;}box.innerHTML='<p>Нет соединения. Проверьте сеть и вкладку ведущего. Личная карта работает без подключения.</p>'+action('Повторить','connect('+host+')','')}
timer=setTimeout(fail,18000)
function start(){if(run!==attempt)return;
let p=peer=new Peer()
p.on('error',()=>{if(peer===p)fail()})
p.on('open',id=>{
if(host){
clearTimeout(timer);let url=location.href.split('#')[0]+'#'+id
box.innerHTML='<p>Код комнаты — <b>'+id+'</b></p><input readonly id="url" aria-label="Ссылка для студентов"><div class="row">'+action('Скопировать ссылку','copyURL(this)')+'</div>'
$('#url').value=url
}else{
let c=conn=p.connect(target,{reliable:true})
c.on('open',()=>{if(run!==attempt)return;clearTimeout(timer);$('#manual').innerHTML='';sharing()})
c.on('data',data=>{if(run!==attempt)return;if(data==='removed'){published=false;if(editPending){editPending=false;revise()}else sharing();return}if(data==='anon'||data==='named'){published=data;sharing();return}if(Array.isArray(data)&&data.length<=300&&data.every(valid)){group=data;draw()}})
c.on('close',()=>{if(peer===p)fail()})
c.on('error',fail)
}})
if(host)p.on('connection',c=>{
if(peers.size>=300){c.close();return}
peers.add(c);c.on('open',()=>c.send(Array.from(points.values())))
c.on('data',v=>{if(v==='remove'){points.delete(c.peer);c.send('removed')}else if(valid(v)&&(points.size<300||points.has(c.peer))){points.set(c.peer,v);c.send(v[2]?'named':'anon')}else return;broadcast()})
c.on('close',()=>peers.delete(c))
})
}
if(window.Peer)start();else{let script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';script.onload=start;script.onerror=fail;document.head.append(script)}
}
async function copyURL(b){try{await navigator.clipboard.writeText($('#url').value);b.textContent='Ссылка скопирована'}catch{$('#url').select();b.textContent='Скопируйте выделенную ссылку'}}

let editPending=false
function sharing(){
 $('#room').innerHTML='<h3>Карта группы</h3><p class="compact">Все участники видят опубликованные координаты. Ваши ответы и балл остаются на устройстве. Точка будет видна до закрытия комнаты. Изменить подпись или убрать точку можно до выхода из этой вкладки.</p><p class="good">'+(published==='named'?'Опубликовано с именем · '+studentName:published==='anon'?'Опубликовано без имени':'Ваша точка пока видна только вам')+' · ('+own.map(Math.round).join(', ')+')</p><div class="row">'+
 (published!=='anon'?action(published?'Убрать имя с карты':'Опубликовать без имени','share(1)'):'')+
 (published!=='named'?action('Опубликовать с именем · '+studentName,'share(2)',''):'')+
 (published?action('Убрать мою точку','share(0)',''):'')+'</div>'
}
function share(mode){
 if(!conn?.open){$('#room').textContent='Соединение прервано. Введите код комнаты повторно.';$('#manual').innerHTML=joinForm();return}
 conn.send(mode===0?'remove':mode===1?own.map(Math.round):[...own.map(Math.round),studentName])
}
function revise(){
 if(published&&conn?.open){editPending=true;share(0);return}
 leave();n=0;survey()
}
