function gameLink(){return '<div class="glass playlink"><div class="label">Игра на оценку · 10 уровней</div><h2>226 мест</h2><p>Получите большинство в Думе вымышленной Федерации Ладония. За каждый выигранный уровень вы получаете один балл.</p><div class="row">'+action(game.finished?'Посмотреть итог игры':game.alloc.length?'Продолжить игру →':'Начать игру →','openGame()')+(game.finished?action('К опросу →','intro()',''):'')+'<b id="gameScore">'+gameText()+'</b></div></div>'}
function gameText(){return 'Победы — '+game.wins+' из 10'+(game.finished?' · Оценка «'+grade(game.wins)+'»':'')}
function openGame(){
 page.hidden=true
 $('#game').hidden=false
 $('#game').innerHTML='<div class="glass" id="arena"></div>'
 stepNav(2)
 if(game.finished)finishGame()
 else startRound()
}
function leaveGame(toSurvey=false){
 $('#game').hidden=true;page.hidden=false
 if(toSurvey&&game.finished)intro();else summaryPage()
}
function startRound(){
 const d=levelData(game.level)
 if(!game.alloc.length)game.alloc=d.rows.map(()=>0)
 $('#arena').innerHTML=`<div class="row"><small>ЛАДОНИЯ · ВЫБОРЫ В ДУМУ</small>${action('← К итогам теста','leaveGame()','')}</div>
 <div class="track">${challenges.map((_,i)=>'<i class="'+(i===game.level?'current':game.results[i]?'won':'')+'">'+(i+1)+'</i>').join('')}</div>
 <h2>${game.level+1}. ${d.title}</h2>
 <p>У «Горизонта» уже ${d.list} мест по списку и ${d.base-d.list} в решённых округах. Для большинства в 226 мест выиграйте ещё <b>${d.need} из ${d.rows.length}</b> округов.</p>
 <p style="margin-top:16px">Распределите до <b>${d.budget}</b> условных голосов между округами. Чтобы получить место, наберите хотя бы на один голос больше каждого соперника. При ничьей место уходит сопернику.</p>
 <details><summary>Правила и оценка</summary><p>Это учебная задача. Все числа вымышлены. В Думе 225 мест распределены по партийным спискам, ещё 225 получают победители в округах. Здесь мы моделируем только оставшиеся спорные округа. Каждый даёт один мандат, независимо от перевеса. Неиспользованный резерв сгорает.</p><p>Каждый уровень — отдельные выборы. Можно менять решение до проверки, повторять попытки и пропускать уровни. Пропуск приносит 0 баллов. За 9–10 побед — «5», за 7–8 — «4», за 5–6 — «3», за 0–4 — «2». Опрос о взглядах на оценку не влияет.</p></details>
 <p class="compact">Выберите номер округа под схемой и меняйте голоса кнопками «−» и «+» или ползунком. Зелёное место получает «Горизонт». Жёлтое пока остаётся спорным и при проверке перейдёт сопернику.</p><div class="elections">${districtPanel(d)}<div>
 ${d.rows.map((r,i)=>`<div class="district" id="district${i}"><div><b>${i+1}. ${r.name}</b><small>У вас ${r.ours} · ${r.third?'У соперников '+r.other+' и '+r.third:'У соперника '+r.other}</small></div>
 <label><input type="range" aria-label="Добавить голоса · ${r.name}" min="0" max="${d.budget}" value="${game.alloc[i]}" id="range${i}" onfocus="pickDistrict(${i})" oninput="allocate(${i},Number(this.value))"><small id="line${i}"></small></label>
 <div class="dial"><button aria-label="Убавить · ${r.name}" id="minus${i}" onclick="allocate(${i},game.alloc[${i}]-1)">−</button><output id="num${i}"></output><button aria-label="Добавить · ${r.name}" id="plus${i}" onclick="allocate(${i},game.alloc[${i}]+1)">+</button></div></div>`).join('')}
 <div id="feedback" role="status"></div><div id="controls" class="row"></div></div></div>`
 refreshGame();scrollTo(0,0)
}
game.results=[]
function allocate(i,v){
 if(game.checked||!Number.isInteger(v))return
 const d=levelData(game.level)
 selectedDistrict=i;game.alloc[i]=Math.min(Math.max(v,0),tally(d,game.alloc).left+game.alloc[i])
 refreshGame()
}
function refreshGame(){
 const d=levelData(game.level),t=tally(d,game.alloc)
 updateSeats(d,t)
 $('#tally').innerHTML='<b>Резерв · '+t.left+' / '+d.budget+'</b><b>Места · '+t.seats+' / 226</b><span>'+(t.win?'Большинство собрано':'Не хватает мест — '+(226-t.seats))+'</span>'
 d.rows.forEach((r,i)=>{
  const a=game.alloc[i],diff=r.ours+a-r.other
  $('#num'+i).textContent='+'+a
  $('#range'+i).value=a;$('#range'+i).disabled=game.checked
  $('#minus'+i).disabled=game.checked||a===0
  $('#plus'+i).disabled=game.checked||!t.left
  $('#line'+i).className=diff>0?'lead':'loss'
  $('#line'+i).textContent=(r.ours+a)+' против '+r.other+' · '+(diff>0?'ваш мандат':diff===0?'ничья':'уступаете')
 })
 $('#feedback').innerHTML=''
 $('#controls').innerHTML=action('Сбросить','game.alloc.fill(0);refreshGame()','')+action('Пропустить','skipLevel()','')+action('Проверить решение','checkRound()')
 if(game.checked){
  $('#feedback').innerHTML='<div class="good"><b>Победа! '+t.seats+' мест из 450.</b> '+d.tip+'<br>'+gameText()+'</div>'
  $('#controls').innerHTML=action(game.level===9?'Получить оценку →':'Следующий уровень →','nextRound()')
 }
}
function checkRound(){
 if(game.checked)return
 const d=levelData(game.level),t=tally(d,game.alloc)
 game.tries++
 if(t.win){game.checked=true;game.results[game.level]=true;game.wins++;refreshGame()}
 else $('#feedback').innerHTML='<div class="bad">Получено '+t.seats+' мест. До большинства не хватает '+(226-t.seats)+'. '+d.tip+' Попробуйте ещё раз.</div>'
 $('#feedback').scrollIntoView({block:'nearest'})
}
function skipLevel(){
 if(game.checked)return
 $('#controls').innerHTML='Пропустить без балла? '+action('Вернуться','refreshGame()','')+action('Пропустить уровень','game.results[game.level]=false;nextRound()')
}
function nextRound(){
 if(game.results[game.level]===undefined)return
 game.level++;game.alloc=[];game.checked=false
 if(game.level===10)finishGame();else startRound()
}
function finishGame(){
 game.finished=true
 $('#arena').innerHTML=`<div class="label">Итог игры · ${studentName}</div><h2>${gameText()}</h2><p>Тест по тексту — ${score()} из 10. Проверок решения — ${game.tries}. Пропущено — ${10-game.wins}.</p>
 <p>В округе победа с перевесом в один голос и победа с перевесом в десять голосов дают по одному месту. Поэтому большинство мест зависит и от распределения поддержки по округам.</p>
 ${game.results.map((won,i)=>'<div class="reportrow"><b>'+(i+1)+'. '+challenges[i][0]+'</b><span>'+(won?'1 балл':'Пропуск · 0')+'</span></div>').join('')}
 <div class="good"><b>Покажите этот экран преподавателю</b><br>Проверка знаний — ${score()} / 10 · Игра — ${game.wins} / 10 · Оценка за игру «${grade(game.wins)}»</div><div class="row">${action('К опросу из 50 утверждений →','leaveGame(true)')}</div>`
 scrollTo(0,0)
}
