function gameLink(){
 return '<div class="playlink"><h2>Карта Ладонии</h2><p>10 выборов на оценку. Удержите свои регионы и соберите 226 мест в Думе.</p><div class="row">'+action(game.finished?'Итоги игры':game.alloc.length?'Продолжить игру →':'Начать игру →','openGame()')+(game.finished?action('К опросу →','intro()',''):'')+'</div></div>'
}
function openGame(){
 page.hidden=true;$('#game').hidden=false;stepNav(2)
 if(game.finished)finishGame();else startRound()
}
function leaveGame(toSurvey=false){
 $('#game').hidden=true;page.hidden=false
 if(toSurvey&&game.finished)intro();else summaryPage()
}
function startRound(){
 const d=challenges[game.level]
 if(!game.alloc.length){game.alloc=d[2].slice();game.selected=5;game.wide=false;game.history=[]}
 $('#game').innerHTML=`<div id="campaign" class="glass">
 <div class="row"><small>ЛАДОНИЯ　 /　 ВЫБОРЫ ${game.level+1} ИЗ 10</small>${action('← К итогам теста','leaveGame()','')}</div>
 <div class="track">${challenges.map((_,i)=>'<i class="'+(i===game.level?'current':game.results[i]?'won':'')+'">'+(i+1)+'</i>').join('')}</div>
 <h2>${d[0]}</h2><p>${d[5]}</p>
 <p class="compact">Выберите регион на карте. Большое число показывает его вес в Думе, нижнее — ваш перевес в голосах. Для победы в регионе нужен минимум +1 после последнего хода.</p><div class="layout">
 <div class="atlasPane">
 <div class="scoreBar"><b id="count"></b><span id="goal"></span></div>
 <div class="power"><i id="power"></i></div>
 <div id="terrain">${country()}</div>
 <div class="key"><span>🟢 Горизонт</span><span>🔵 Соперник</span><span>🟠 Ничья</span><span>🔴 Ответ соперника</span></div>
 <p class="mapHelp">Стрелка показывает прогноз. Жёлтый контур выделяет ваш выбор, пунктир — соседей, которые получат по голосу при совместной кампании.</p>
 </div>
 <div class="desk">
 <div id="situation"></div>
 <div id="turn"></div>
 <div id="log" aria-live="polite"></div>
 </div></div>
 <details><summary>Правила · как получить 226 мест</summary>
 <p>Из 450 мест 225 распределены по партийным спискам. Из них у «Горизонта» уже ${d[1]}. Остальные 225 распределены между 12 регионами. В этой вымышленной системе лидер региона получает весь его пакет мест. При ничьей места остаются у соперника.</p>
 <p>За ход выберите один регион. Вложите все голоса туда или отдайте два из них на совместную кампанию. Тогда каждый сосед с общей границей получит по одному дополнительному голосу за счёт местных сторонников. У внутренних регионов соседей больше. Касание углами не считается.</p>
 <p>Соперник одновременно добавит свои голоса в отмеченный красным регион. Его план известен с начала партии. Голоса накапливаются. После подтверждения ход нельзя отменить. Для победы удержите минимум 226 мест после последнего ответа соперника.</p>
 <p>Один выигранный уровень — один балл. Попытки без штрафа, пропуск — ноль. За 9–10 побед — «5», 7–8 — «4», 5–6 — «3», меньше пяти — «2».</p></details>
 <div class="row" id="secondary"></div></div>`
 updateTurn();scrollTo(0,0)
}
function selectLand(i){game.selected=i;updateTurn()}
function setMode(wide){game.wide=wide;updateTurn()}
function updateTurn(){
 const d=challenges[game.level],a=game.alloc,t=game.history.length,s=game.selected,b=d[3][t],total=seatsOf(d,a)
 const projected=b?moveVotes(d,a,t,s,game.wide):a,next=seatsOf(d,projected),change=next-total
 paint(d,a,projected)
 $('#count').textContent='Горизонт · '+total+' / 450'
 $('#goal').textContent=total>=226?'Большинство · +'+(total-226):'До 226 мест ещё '+(226-total)
 $('#power').style.width=total/450*100+'%'
 $('#situation').innerHTML='<small>По списку '+d[1]+' · По регионам '+(total-d[1])+'</small>'
 $('#log').innerHTML=game.history.length?'<div class="turnLog">'+game.history.at(-1)+'</div>':''
 if(!b){
  const win=total>=226
  $('#turn').innerHTML='<div class="'+(win?'good':'bad')+'"><h3>'+(win?'Большинство получено':'Большинства нет')+'</h3>'+total+' мест из 450. '+(win?'Зачтён один балл.':'Не хватило мест — '+(226-total)+'. Можно повторить уровень.')+'</div>'+action(win?(game.level===9?'Получить оценку →':'Следующие выборы →'):'Сыграть ещё раз',win?'nextRound()':'restartLevel()')+'<details><summary>Все ходы</summary>'+game.history.map(x=>'<p>'+x+'</p>').join('')+'</details>'
  $('#secondary').innerHTML=win?'':action('Пропустить','skipLevel()','')
  return
 }
 const [enemy,power]=d[4][t]
 $('#turn').innerHTML=`<div class="roundTag">Ход ${t+1} / ${d[3].length} · У вас ${b} голосов</div>
 <div class="opponent">Соперник · ${lands[enemy]} +${power}</div>
 <div class="nextMoves">${d[4].slice(t+1).map(([j,v],k)=>'Ход '+(t+k+2)+' · у вас '+d[3][t+k+1]+' · соперник '+lands[j]+' +'+v).join('<br>')}</div>
 <h3>${lands[s]} · ${weights[s]} мест</h3>
 <p>Ваш перевес <b>${signed(a[s])} → ${signed(projected[s])}</b></p>
 <div class="modes">
 <button aria-pressed="${!game.wide}" onclick="setMode(false)">Все +${b} сюда</button>
 <button aria-pressed="${game.wide}" onclick="setMode(true)">+${b-2} сюда и +1 соседям</button></div>
 <p class="near">Соседи · ${borders[s].map(i=>lands[i]).join(', ')}</p>
 <div class="forecast" aria-live="polite">После ответа соперника<br><strong>${next} из 450</strong> · ${signed(change)} мест<br>${changes(a,projected)}</div>
 ${action('Подтвердить ход →','commitMove('+game.level+','+t+')')}`
 $('#secondary').innerHTML=action('Пропустить уровень','skipLevel()','')
}
function changes(a,b){
 const gain=[],loss=[]
 a.forEach((v,i)=>{if(v<=0&&b[i]>0)gain.push(lands[i]);if(v>0&&b[i]<=0)loss.push(lands[i])})
 return [gain.length?'Получаете — '+gain.join(', '):'',loss.length?'Теряете — '+loss.join(', '):''].filter(Boolean).join('<br>')||'Места пока не переходят.'
}
function commitMove(level,t){
 if(level!==game.level||t!==game.history.length)return
 const d=challenges[level],s=game.selected,a=game.alloc
 if(!d[3][t])return
 const result=moveVotes(d,a,t,s,game.wide)
 game.history.push('<b>Ход '+(t+1)+' · '+lands[s]+'</b> '+(game.wide?'и соседи':'')+'<br>'+changes(a,result)+' '+signed(seatsOf(d,result)-seatsOf(d,a))+' мест.')
 game.alloc=result
 const end=t+1===d[3].length
 if(end){
  game.tries++
  if(seatsOf(d,result)>=226){game.results[level]=true;game.wins++;game.records[level]=seatsOf(d,result)}
 }
 updateTurn()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  a.forEach((v,i)=>{if(v!==result[i])$('#land'+i+' path').animate([{filter:'brightness(1.9)'},{filter:'brightness(1)'}],{duration:700})})
 }
 if(end)$('#turn').scrollIntoView({block:'nearest',behavior:'smooth'})
}
function restartLevel(){if(game.results[game.level])return;game.alloc=[];startRound()}
function skipLevel(){
 if(game.results[game.level])return
 $('#secondary').innerHTML='Пропустить без балла? '+action('Продолжить','updateTurn()','')+action('Да, пропустить','skipConfirmed()')
}
function skipConfirmed(){if(game.results[game.level])return;game.results[game.level]=false;nextRound()}
function nextRound(){
 if(game.results[game.level]===undefined)return
 game.level++;game.alloc=[]
 if(game.level===10){game.finished=true;finishGame()}else startRound()
}
function finishGame(){
 $('#game').innerHTML=`<div class="glass"><small>Покажите этот экран преподавателю</small><h2>${studentName}</h2><h3>Оценка за игру «${grade(game.wins)}»</h3>
 <p>Тест — ${score()} / 10 · Выиграно выборов — ${game.wins} / 10 · Завершённых попыток — ${game.tries}</p>
 ${challenges.map(([name],i)=>'<div class="reportrow"><b>'+(i+1)+'. '+name+'</b><span>'+(game.results[i]?game.records[i]+' мест · 1 балл':'Пропуск · 0')+'</span></div>').join('')}
 <p>Почему один дополнительный голос в регионе с ничьей может дать больше мест, чем пять голосов там, где вы уже лидируете?</p>
 ${action('К опросу из 50 утверждений →','leaveGame(true)')}</div>`
 scrollTo(0,0)
}
