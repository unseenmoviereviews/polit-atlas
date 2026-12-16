let selectedDistrict=0,lastTotal=null
function districtPanel(d){
 selectedDistrict=0;lastTotal=null
 return `<aside id="board"><div class="chamber"><div id="hall"></div><div class="legend">
 <div class="part green">Горизонт <b id="cg"></b></div>
 <div class="part amber">Спорные <b id="ca"></b></div>
 <div class="part blue">Остальные <b id="cb"></b></div>
 <b id="threshold"></b></div>
 <div class="picks">${d.rows.map((r,i)=>`<button id="pick${i}" title="${r.name}" aria-label="Выбрать округ ${r.name}" onclick="pickDistrict(${i})">${i+1}</button>`).join('')}</div>
 <div class="liveVote"><button id="takeVote" aria-label="Убавить один голос" onclick="allocate(selectedDistrict,game.alloc[selectedDistrict]-1)">−</button><div><b id="activeName"></b><div class="race"><i id="raceFill"></i></div><span id="activeScore"></span></div><button id="giveVote" aria-label="Добавить один голос" onclick="allocate(selectedDistrict,game.alloc[selectedDistrict]+1)">+</button></div>
 </div><div id="tally" class="tally" aria-live="polite"></div></aside>`
}
function seatState(r,i){
 return r.ours+game.alloc[i]>r.other?'green':game.checked?'blue':'amber'
}
function liveHall(d){
 let dots=[]
 for(let row=0;row<10;row++){
  const n=27+4*row,r=94+13*row
  for(let i=0;i<n;i++){
   const theta=Math.PI*i/(n-1)
   dots.push({x:(224-r*Math.cos(theta)).toFixed(2),y:(224-r*Math.sin(theta)).toFixed(2),theta,row})
  }
 }
 let body=dots.sort((a,b)=>a.theta-b.theta||a.row-b.row).map(({x,y,row},j)=>{
  const k=j-d.base,variable=k>=0&&k<d.rows.length
  const state=variable?seatState(d.rows[k],k):k<0?'green':'blue'
  return `<circle cx="${x}" cy="${y}" r="4.5" class="chair ${state}" style="--delay:${row*22+Math.abs(j-225)*.8}ms" ${variable?'id="seat'+k+'" onclick="pickDistrict('+k+')"':''}><title>${variable?d.rows[k].name:state==='green'?'Горизонт':'Остальные'}</title></circle>`
 }).join('')
 return `<svg viewBox="-6 -6 460 245" role="img" aria-label="Зал Думы, 450 мест">${body}<text id="seatNumber" x="224" y="190" text-anchor="middle" font-size="46" font-weight="700" fill="white"></text><text x="224" y="218" text-anchor="middle" font-size="19" fill="#d5f8ff">из 450</text></svg>`
}
function pickDistrict(i){
 selectedDistrict=i
 const d=levelData(game.level)
 updateSeats(d,tally(d,game.alloc))
}
function pulse(node,size=2.4){
 if(!node.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 node.animate([{transform:'scale(1)'},{transform:'scale('+size+')',filter:'brightness(1.6)',offset:.38},{transform:'scale(1)'}],{duration:550,easing:'ease-out'})
}
function updateSeats(d,t){
 if(lastTotal===null)$('#hall').innerHTML=liveHall(d)
 const current=selectedDistrict,remaining=game.checked?0:d.rows.length-t.won
 d.rows.forEach((r,i)=>{
  const state=seatState(r,i),seat=$('#seat'+i),pick=$('#pick'+i),active=current===i
  if(!seat.classList.contains(state)){
   seat.setAttribute('class','chair '+state)
   pulse(seat);pulse(pick,1.25)
  }
  seat.classList.toggle('chosen',active)
  pick.className=state
  pick.setAttribute('aria-pressed',String(active))
  $('#district'+i).classList.toggle('focusDistrict',active)
  $('#district'+i).classList.toggle('wonSeat',state==='green')
 })
 const delta=lastTotal===null?0:t.seats-lastTotal
 $('#seatNumber').textContent=t.seats
 $('#cg').textContent=t.seats
 $('#cb').textContent=450-t.seats-remaining
 $('#ca').textContent=remaining
 $('#threshold').textContent=t.win?'Большинство собрано!':'До 226 мест ещё '+(226-t.seats)
 if(delta){
  pulse($('#seatNumber'),1.24)
  const badge=document.createElement('strong')
  badge.className='delta';badge.textContent=(delta>0?'+':'')+delta
  $('#hall').append(badge);setTimeout(()=>badge.remove(),950)
  if(t.win&&lastTotal<226)pulse($('#threshold'),1.1)
 }
 lastTotal=t.seats
 const r=d.rows[current],ours=r.ours+game.alloc[current],gap=ours-r.other
 $('#activeName').textContent=(current+1)+'. '+r.name+' · '+ours+' : '+r.other
 $('#activeScore').textContent=gap>0?'Лидерство +'+gap:gap===0?'Ничья · место у соперника':'Отставание '+Math.abs(gap)
 $('#raceFill').style.width=ours/(ours+r.other)*100+'%'
 $('#takeVote').disabled=game.checked||!game.alloc[current]
 $('#giveVote').disabled=game.checked||!t.left
}
