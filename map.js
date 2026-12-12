function mapHTML(){return `<div class="glass split"><div><h2>Карта взглядов</h2><div id="plot" class="map"></div><p class="compact">${own?'<b style="color:#ad4600">● Вы</b>　':''}<b style="color:#00669e">● Группа</b>　<span id="total"></span></p><label><input type="checkbox" style="width:auto" checked onchange="showPeople=this.checked;draw()"> Исторические ориентиры</label><p class="compact">Центр — 0. Каждая клетка равна одной единице. При совпадении нескольких точек число участников видно в подсказке.</p><div id="room">${isHost?'':invited?'':'Для сравнения с группой откройте ссылку преподавателя до начала опроса. Можно также ввести код комнаты после прохождения.'}</div><div id="manual"></div></div><div id="legend"><h3>Как читать карту</h3><p class="compact">Чем левее, тем больше роль общественного сектора. Правее — больше доверия рынку. Выше — больше личной свободы, ниже — больше полномочий у власти.</p><p class="compact">Портреты — условные авторские оценки по отдельным решениям. Эти люди не проходили опрос. Близость точек не означает совпадения всех взглядов. Нажмите на портрет для разбора.</p>${people.map(([name,title,b,x,y],i)=>`<details id="d${i}"><summary><img class="mini" src="p${i}.jpg" alt="">${name}</summary><p><b>X ${x??'не определён'}　Y ${y}</b><br>${b}</p></details>`).join('')}</div></div>`}
function pos(x,y){return 'left:'+(50+x*5)+'%;top:'+(50-y*5)+'%'}
function focusBio(i){let d=$('#d'+i);d.open=true;d.scrollIntoView({block:'center',behavior:'smooth'})}
function draw(){
if(!$('#plot'))return
let html='<em>Личная свобода</em><em>Контроль</em><em>Регулирование</em><em>Рынок</em>'
if(showPeople)people.forEach(([name,,,x,y],i)=>{if(x==null)html+='<div class="band"></div>';html+='<button title="'+name+'" class="dot face" style="'+pos(x??-8.7,y)+';background:url(p'+i+'.jpg) center 22%/cover" aria-label="'+name+'" onclick="focusBio('+i+')"></button>'})
let bins={}
for(let p of group)bins[p]=(bins[p]||0)+1
for(let p in bins){let [x,y]=p.split(',').map(Number);html+='<span class="dot" style="'+pos(x,y)+';z-index:2" title="Участников: '+bins[p]+' · '+p+'"></span>'}
if(own)html+='<span class="dot me" style="'+pos(...own)+'" title="Ваш результат"></span>'
$('#plot').innerHTML=html;$('#total').textContent='Точек группы — '+group.length
if(!isHost&&!invited&&!$('#code'))$('#manual').innerHTML='<input id="code" aria-label="Код комнаты" placeholder="Код комнаты"><br>'+action('Подключиться без отправки точки','joinCode()','')+'<p class="compact">При подключении через WebRTC ведущему может быть виден сетевой адрес.</p>'
}
let target=roomId,timer
function joinCode(){target=$('#code').value.trim().split('#').pop();if(/^[a-z0-9-]{12,64}$/i.test(target))connect(false);else $('#room').textContent='Проверьте код комнаты.'}
function teacher(){isHost=true;render(3,`<div class="glass"><h2>Занятие в группе</h2><p>Оставьте эту вкладку открытой. Передайте ссылку только своей группе. Любой получивший ссылку может посмотреть карту и добавить точку. Имена, баллы и ответы не собираются. Карта существует до закрытия или обновления вкладки ведущего.</p><div id="invite"></div>${action('Закрыть комнату и вернуться','location.reload()','')}</div>${mapHTML()}`);draw();connect(true)}
function valid(p){return Array.isArray(p)&&p.length===2&&p.every(x=>Number.isInteger(x)&&Math.abs(x)<=10)}
function broadcast(){group=Array.from(points.values());draw();for(let c of peers)if(c.open)c.send(group)}
function leave(){clearTimeout(timer);if(peer)peer.destroy();peer=null;published=false;group=[];showPeople=true;conn=null}
function connect(host){
leave();let box=$(host?'#invite':'#room');box.innerHTML='<p>Подключение к комнате…</p>'
function fail(){if(!box.isConnected)return;clearTimeout(timer);box.innerHTML='<p>Нет соединения. Проверьте сеть и вкладку ведущего. Личная карта работает без подключения.</p>'+action('Повторить','connect('+host+')','')}
timer=setTimeout(fail,18000)
function start(){
let p=peer=new Peer()
p.on('error',()=>{if(peer===p)fail()})
p.on('open',id=>{
if(host){
clearTimeout(timer);let url=location.href.split('#')[0]+'#'+id
box.innerHTML='<p>Код комнаты — <b>'+id+'</b></p><input readonly id="url" aria-label="Ссылка для студентов"><div class="row">'+action('Скопировать ссылку','copyURL(this)')+'</div>'
$('#url').value=url
}else{
let c=conn=p.connect(target,{reliable:true})
c.on('open',()=>{clearTimeout(timer);sharing()})
c.on('data',data=>{if(Array.isArray(data)&&data.length<=300&&data.every(valid)){group=data;draw()}})
c.on('close',()=>{if(peer===p)fail()})
c.on('error',fail)
}})
if(host)p.on('connection',c=>{
if(peers.size>=300){c.close();return}
peers.add(c);c.on('open',()=>c.send(Array.from(points.values())))
c.on('data',v=>{if(v==='remove')points.delete(c.peer);else if(valid(v)&&points.size<300)points.set(c.peer,v);else return;broadcast()})
c.on('close',()=>peers.delete(c))
})
}
if(window.Peer)start();else{let script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';script.onload=start;script.onerror=fail;document.head.append(script)}
}
async function copyURL(b){try{await navigator.clipboard.writeText($('#url').value);b.textContent='Ссылка скопирована'}catch{$('#url').select();b.textContent='Скопируйте выделенную ссылку'}}
function sharing(){$('#room').innerHTML='<h3>Вы в комнате</h3><p class="compact">Всем по ссылке будут видны только округлённые координаты ('+own.map(Math.round).join(', ')+'). Участие добровольное. Точка останется до закрытия комнаты. Убрать её можно в этой вкладке до выхода.</p>'+action(published?'Убрать мою точку':'Добавить мою точку','share()')}
function share(){if(conn?.open){published=!published;conn.send(published?own.map(Math.round):'remove');sharing()}}
