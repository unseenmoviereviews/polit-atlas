const $=s=>document.querySelector(s),page=$('#page'),roomId=location.hash.slice(1),invited=/^[a-z0-9-]{12,64}$/i.test(roomId)
let autoDot=true;let stage=0,n=0,answers=[],marks=[],own=null,group=[],showPeople=true,peer,conn,isHost=false,peers=new Set(),points=new Map(),published=false
const action=(text,fn,cls='primary')=>'<button class="'+cls+'" onclick="'+fn+'">'+text+'</button>'
function stepNav(current){
 $('nav').innerHTML=['Справка','Тест','Игра','Опрос','Карта'].map((t,i)=>'<span class="'+(current===i?'on':'')+'">0'+(i+1)+'　'+t+'</span>').join('')
}
function render(s,html){
stage=s
stepNav(s>=2?s+1:s)
$('#host').hidden=s!==0||invited
page.innerHTML=html
scrollTo(0,0)}
const globe=`<svg class="globe" viewBox="0 0 400 400" aria-hidden="true"><defs>
<radialGradient id="o" cx=".65" cy=".8" r=".8"><stop stop-color="#a6ffff"/><stop offset=".53" stop-color="#06afdc"/><stop offset=".85" stop-color="#0060b3"/><stop offset="1" stop-color="#bafaff"/></radialGradient>
<linearGradient id="g" x2="0" y2="1"><stop stop-color="white" stop-opacity=".95"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
<linearGradient id="l" x2=".3" y2="1"><stop stop-color="#e7ff90"/><stop offset="1" stop-color="#44a920"/></linearGradient></defs>
<circle cx="200" cy="200" r="168" fill="url(#o)" stroke="#efffff" stroke-width="2"/>
<g transform="rotate(19 200 200)" fill="none" stroke="#d1ffff" stroke-opacity=".48"><ellipse cx="200" cy="200" rx="68" ry="168"/><ellipse cx="200" cy="200" rx="128" ry="168"/><ellipse cx="200" cy="200" rx="168" ry="66"/><ellipse cx="200" cy="200" rx="168" ry="120"/><path d="M32 200H368M200 32V368"/></g>
<path fill="url(#l)" d="M130 133l25-21 9 14 17-18-10-13 33-27 41 6 14 14 32-4 33 36 22 38-25 9-9 24-19 5-22 31-19-36-21 6-12 17-32-43-19-12-16 10-24-6-17 5 1-16 20-4zM119 175l39 1 19 16 21 2 14 25 26-1-25 29-8 26-19 18-12 28-21 10-9-23-2-34-13-19-1-18-36-2-16-24 15-19 11-16zM211 284l10-13-5 26-10 5zM102 127l9-22 10 16-8 9z"/>
<ellipse cx="181" cy="127" rx="125" ry="78" fill="url(#g)" transform="rotate(-19 181 127)"/>
<path d="M45 186C-88 345 324 277 389 132Q398 106 348 110C466 121 211 331 26 275Q-12 249 45 186" fill="#efffff" opacity=".9"/><circle cx="326" cy="199" r="8" fill="white"/></svg>`
function home(){render(0,`<div class="glass hero">${globe}<svg class="wave" viewBox="0 0 1000 210"><path d="M0 199Q460 200 1000 19V210H0" fill="#fff2"/><path d="M0 184Q720 258 1000 0Q790 240 0 210" fill="#d6ffb4aa"/></svg><div class="label">Обществознание　/　Практикум</div>
<h1>Политические партии<br>и движения</h1><p>Как граждане влияют на власть? Сравните позиции российских и зарубежных деятелей, проверьте знания и найдите своё место на карте взглядов.</p>
${action('Читать справку ↓',"document.getElementById('read').scrollIntoView({behavior:'smooth'})",'')}</div>
${invited?'<p class="good">Вы открыли приглашение на занятие. После опроса откроется общая карта.</p>':''}
<div id="read" class="glass"><div class="label">01　/　Разбор ситуации</div><h2>Кто решает судьбу городского парка?</h2>
<p>На месте парка хотят построить торговый центр. Жители собирают подписи, проводят собрание и предлагают сохранить зелёную зону. Часть активистов идёт дальше — выдвигает кандидатов от партии на выборы городского совета. Цель у них пока общая. Чем различаются способы её достижения?</p></div>
<div class="cols"><article><h2>Партия</h2><p>Политическая партия стремится участвовать в осуществлении власти через своих представителей. На выборах она выдвигает кандидатов, объединяет интересы разных групп и предлагает программу действий.</p><p><b>Программа</b> объясняет, какие решения предлагает партия. <b>Устав</b> определяет, как вступают в неё и выбирают руководство. В примере с парком программа может охватывать также бюджет, транспорт и жильё.</p></article>
<article><h2>Движение</h2><p>Общественно-политическое движение объединяет людей ради перемен или защиты существующего порядка. Оно влияет на решения через петиции, демонстрации, публичные кампании и переговоры. Состав участников может быть гибким.</p><p>За сохранение парка могут выступить сторонники разных партий. У движения бывают лидеры и постоянные организации. Его участникам не обязательно добиваться депутатских мандатов.</p></article></div>
<div class="glass"><h2>Что меняется после выборов?</h2><p>В парламентской системе несколько партий могут договориться о совместном правительстве. Это <b>коалиция</b>. Остальные могут составить <b>оппозицию</b>, проверять работу кабинета и предлагать свои проекты, например альтернативный бюджет.</p><p>При однопартийной системе политическая власть закреплена за одной партией. При двухпартийной основные шансы сменить друг друга у власти имеют две крупные силы. При многопартийной за влияние соперничают несколько значимых партий. Важно смотреть и на реальную возможность конкуренции. Многократные победы одной партии сами по себе ещё не означают запрета для остальных.</p>
<h3>Где здесь идеология?</h3><p>Идеология связывает ценности с представлениями о том, как устроить общество. Либералы подчёркивают права личности, консерваторы — преемственность институтов, социалисты — равенство и общественный контроль над экономикой. Внутри каждого направления есть споры. Например, сторонники свободы слова могут расходиться в том, кто должен оплачивать обучение.</p></div>
<div class="glass"><div class="label">Россия и СССР　/　XIX–XX века</div><h2>Кто решает, кому принадлежит земля?</h2><p>Сравните Столыпина и Чернова. Первый предлагал закрепить надел в личной собственности, второй хотел исключить землю из купли-продажи. Обоих волновало положение крестьян. Почему они предлагали столь разные решения?</p><p>Затем сопоставьте взгляды на власть. В 1990 году при Горбачёве изменилась статья 6 Конституции СССР. В 1990-е Гайдар и Зюганов уже конкурировали в многопартийной системе и спорили о роли рынка.</p><h3>18 биографий · 13 из истории России и СССР</h3><p class="compact">Для каждого деятеля выбран конкретный период. В российском разделе рассматриваются позиции до 1999 года. Даты фотографий могут отличаться.</p></div>${filters()}<div id="bios" class="cards">${cards()}</div>
<details><summary>Материалы для чтения</summary><p><a href="https://www.britannica.com/topic/political-party">Britannica · Политическая партия</a> · <a href="https://www.britannica.com/topic/social-movement">Общественное движение</a> · <a href="https://www.parliament.uk/about/living-heritage/transformingsociety/electionsvoting/womenvote/">Парламент Великобритании · Женщины и выборы</a> · <a href="https://www.fdrlibrary.org/">Президентская библиотека Рузвельта</a></p></details>
<div class="glass row"><div><h3>Проверка по тексту</h3>10 вопросов с пояснениями. Один верный ответ.</div>${action('Начать тест →','n=0;test()')}</div>`)}
function test(){
let q=quiz[n],v=marks[n],done=v!=null
render(1,`<div class="glass test"><div class="label">Проверка знаний　/　${n+1} из 10</div><progress max="10" value="${marks.length}"></progress><h2>${q[0]}</h2>${q.slice(1,4).map((s,i)=>'<button '+(done?'disabled':'onclick="marks[n]='+i+';test()"')+' class="'+(v===i?'selected':'')+'">'+s+'</button>').join('')}${done?`<div role="status" class="${v===q[4]?'good':'bad'}">${v===q[4]?'Верно.':'Верный ответ — '+q[q[4]+1]+'.'} ${q[5]}</div><div class="row">${action('К справке','home()','')}${action(n===9?'Итоги →':'Дальше →',n===9?'summaryPage()':'n++;test()')}</div>`:''}</div>`)}
function score(){return marks.filter((v,i)=>quiz[i][4]===v).length}
function summaryPage(){render(1,`<div class="glass test"><div class="label">Знания　/　Результат · ${studentName}</div><h1>${score()} из 10</h1>${gameLink()}${marks.map((v,i)=>quiz[i][4]===v?'':'<details><summary>'+quiz[i][0]+'</summary><p>Ваш ответ — '+quiz[i][1+v]+'.<br>Верно — '+quiz[i][1+quiz[i][4]]+'. '+quiz[i][5]+'</p></details>').join('')}<div class="row">${action('Пройти заново','marks=[];n=0;test()','')}</div></div>`)}
function intro(){render(2,`<div class="glass test"><div class="label">50 утверждений　/　Без оценки</div><h2>Какие решения вы поддержали бы?</h2><p>Выберите степень согласия с каждым утверждением. Можно отвечать от своего имени или от лица вымышленного персонажа. Если вопрос вызывает сомнения, выберите нейтральный ответ.</p><p>По горизонтали сравним роль государства и рынка. По вертикали — приоритет контроля и личной свободы. Здесь нет правильных ответов. Балл за знания уже выставлен.</p><p>Ответы хранятся в памяти этой вкладки до обновления. Если вы подключены к комнате, группа увидит вашу округлённую точку без имени. Оценка за игру останется на экране.</p><label><input style="width:auto" type="checkbox" ${autoDot?"checked":""} onchange="autoDot=this.checked"> Автоматически показать точку без имени в комнате группы после опроса</label><div class="row">${action('← Итоги игры','openGame()','')}${action('Начать опрос →','n=0;survey()')}</div></div>`)}
const scale=['Совсем не согласен','Скорее не согласен','Нейтрально / затрудняюсь','Скорее согласен','Полностью согласен']
function survey(){render(2,`<div class="glass test"><div class="label">Моя позиция　/　${n+1} из 50</div><progress max="50" value="${n+1}"></progress><h2>${items[n].slice(1)}</h2>${scale.map((s,i)=>action(s,'choose('+(i-2)+')',answers[n]===i-2?'selected':'')).join('')}<div class="row">${action('← Назад',n?'n--;survey()':'intro()','')}<small>Выбор открывает следующий шаг</small></div></div>`)}
function choose(v){answers[n]=v;if(n<49){n++;survey()}else{own=[axis(0),axis(1)];result()}}
function axis(k){return answers.reduce((sum,v,i)=>sum+(i%2===k?v*(items[i][0]==='+'?1:-1):0),0)/5}
function fmt(v){return (v>0?'+':'')+v.toFixed(1).replace('.',',')}
function result(){render(3,`<div class="glass"><div class="label">Проверка знаний　${score()} / 10 · Игра　${game.wins} / 10 · Оценка «${grade(game.wins)}»</div><h2>Ваши координаты</h2><h3>${studentName}</h3><div class="score">X ${fmt(own[0])}　 Y ${fmt(own[1])}</div>${publication()}</div><div class="glass"><h2>Что значит ваш результат</h2>${overview()}<p>${reading()}</p><div class="cols"><div>${explain(own[0],0)}</div><div>${explain(own[1],1)}</div></div><details><summary>Как получены числа и что на них повлияло?</summary><p>По каждой оси 25 ответов от −2 до +2. Для утверждений в сторону регулирования или контроля знак меняется. Сумма делится на 5. Диапазон от −10 до +10. Ноль может означать взаимную компенсацию. Это учебная модель без психометрической проверки. Она не определяет партийную принадлежность.</p>${items.map((s,i)=>'<p>'+ (i+1)+'. '+s.slice(1)+'<br><b>'+scale[answers[i]+2]+' · '+'XY'[i%2]+' '+fmt(answers[i]*(s[0]==='+'?1:-1)/5)+'</b></p>').join('')}</details>${parallels()}</div>${mapHTML()}<div class="glass"><h3>Вопрос для обсуждения</h3>Выберите два решения, с которыми вы согласны по разным причинам. Что теряется, когда эти ответы сводят к одной точке?<div class="row">${action('Изменить ответы','revise()','')}${action('Завершить на устройстве','location.reload()')}</div></div>`);draw();if(/^[a-z0-9-]{12,64}$/i.test(target))connect(false)}
let studentName=''
function enter(e){
 e.preventDefault()
 const fields=[$('#surname'),$('#given')]
 for(const f of fields){
  f.value=f.value.trim().replace(/ +/g,' ')
  if(!/^[\p{L}][\p{L}\p{M} ’'‑-]{0,39}$/u.test(f.value)){
   f.setCustomValidity('Введите имя или фамилию буквами, без цифр.');f.reportValidity();return
  }
 }
 studentName=fields.map(f=>f.value).join(' ')
 home()
}
function login(){
 render(0,`<div class="glass hero"><div class="label">Обществознание　/　Практикум</div>${globe}<h1>Политические партии<br>и движения</h1><p>Россия и СССР в 13 биографиях. Сравните позиции политиков и найдите свои координаты.</p></div>
 <form class="glass" onsubmit="enter(event)" oninput="event.target.setCustomValidity('')"><h2>Вход студента</h2>
 <div class="cols"><label>Фамилия<input id="surname" required maxlength="40" autocomplete="family-name" placeholder="Введите фамилию"></label><label>Имя<input id="given" required maxlength="40" autocomplete="given-name" placeholder="Введите имя"></label></div>
 <p class="compact" style="margin-top:16px">После теста по справке вы сыграете в «226 мест» на оценку. Затем пройдёте опрос из 50 утверждений. После опроса в комнате автоматически появится ваша точка без имени. Перед опросом это можно отключить.</p>
 <p class="compact">${invited?'Вы вошли по приглашению. После опроса автоматически откроется карта группы. При подключении через WebRTC ведущему может быть виден сетевой адрес.':'Для общей карты откройте ссылку преподавателя или введите код комнаты в конце. Преподаватель создаёт комнату кнопкой «Карта группы».'}</p>
 <button class="primary">Перейти к справке →</button></form>`)
}
login()

function reading(){
 const [x,y]=own
 if(answers.every(a=>a===0))return 'Вы выбрали нейтральный вариант во всех вопросах. Точка оказалась в центре из-за отсутствия выраженных предпочтений. По этим ответам нельзя определить ваши взгляды.'
 return 'Ваша оранжевая точка '+(x===0&&y===0?'в центре':[(x<0?'левее центра':x>0?'правее центра':''),(y>0?'выше горизонтальной оси':y<0?'ниже горизонтальной оси':'')].filter(Boolean).join(' и '))+'. Чем дальше от нуля по каждой оси, тем сильнее перевес ответов в одну сторону. Балл за знания от координат не зависит. Близость к портрету на карте не означает согласия со всеми взглядами этого человека.'
}
function explain(v,k){
 const rows=answers.map((a,i)=>({i,d:a*(items[i][0]==='+'?1:-1)})).filter(o=>o.i%2===k&&o.d).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))
 const plus=rows.filter(r=>r.d>0),minus=rows.filter(r=>r.d<0)
 const choices=k?['государственный контроль','личная свобода']:['общественное регулирование','рыночная свобода']
 const heading='<h3>'+(k?'Y · Гражданские свободы':'X · Экономика')+' '+fmt(v)+'</h3>'
 if(!rows.length)return heading+'<p>Все 25 ответов нейтральны. По этой оси вывод сделать нельзя.</p>'
 const samples=[v<0?minus[0]:plus[0],v<0?plus[0]:minus[0]].filter(Boolean)
 const why=!v?'Ответы в противоположных направлениях полностью уравновесили друг друга.':(Math.abs(v)<2?'Небольшой':Math.abs(v)<6?'Умеренный':'Выраженный')+' перевес. '+(k?(v>0?'Больше веса получили ответы в пользу личного выбора и ограничения полномочий власти.':'Больше веса получили ответы в пользу единых правил и расширения полномочий власти.'):(v>0?'Больше веса получили ответы в пользу частной инициативы и рыночных цен.':'Больше веса получили ответы в пользу социальных гарантий и регулирования экономики.'))
 return heading+'<p>'+why+'</p><p class="compact">Из 25 ответов нейтральных — '+(25-rows.length)+'. Остальные распределились так — '+choices[0]+' ('+minus.length+'), '+choices[1]+' ('+plus.length+').</p>'+samples.map(({i,d})=>'<p class="compact">«'+items[i].slice(1)+'»<br><b>'+scale[answers[i]+2]+' · '+fmt(d/5)+' по оси '+'XY'[k]+'</b></p>').join('')
}
