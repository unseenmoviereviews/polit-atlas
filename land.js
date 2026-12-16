const vertices=[
 [[60,105],[209,40],[395,64],[549,26],[688,85]],
 [[39,185],[198,165],[363,191],[527,147],[741,197]],
 [[62,301],[224,307],[383,285],[557,320],[715,307]],
 [[130,418],[244,444],[396,396],[570,454],[654,420]]
]
const anchors=[[128,117],[291,110],[456,107],[614,110],[124,239],[290,232],[461,235],[642,235],[152,361],[303,353],[475,368],[617,371]]
function frontier(a,b,coast){
 if(a[0]+a[1]*1000>b[0]+b[1]*1000)return frontier(b,a,coast).reverse()
 let points=[a],seed=a[0]*17+b[1]*19+a[1]
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),steps=coast?24:13
 for(let i=1;i<steps;i++){
  seed=seed*16807%2147483647
  const p=i/steps,w=Math.sin(p*Math.PI)*(Math.sin(p*10+seed%2)*(coast?13:8)+(seed%27-13)*(coast?1:.48))
  points.push([Math.round(a[0]+dx*p+dy/len*w),Math.round(a[1]+dy*p-dx/len*w)])
 }
 return points.concat([b])
}
function shape(i){
 const r=Math.floor(i/4),c=i%4,pts=[vertices[r][c],vertices[r][c+1],vertices[r+1][c+1],vertices[r+1][c]]
 return 'M'+pts.flatMap((a,k)=>frontier(a,pts[(k+1)%4],[r===0,c===3,r===2,c===0][k])).map(p=>p.join(',')).join(' ')+'Z'
}
function country(){
 return `<svg viewBox="0 0 780 485" id="country" aria-label="Выбор региона на карте Ладонии" role="group">
 <defs><pattern id="sea" width="39" height="39" patternUnits="userSpaceOnUse"><path d="M39 0H0V39" fill="none" stroke="#e3ffff" opacity=".35"/></pattern>
 ${[['us','#35a680','#00644f'],['them','#4382bb','#244484'],['tie','#dc9227','#a44b0d']].map(([id,a,b])=>'<linearGradient id="'+id+'" x2=".25" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>').join('')}</defs>
 <rect width="780" height="485" fill="url(#sea)"/>
 <g fill="#095475" font-size="12" letter-spacing="3"><text x="22" y="35">СЕВЕРНЫЙ ПРОЛИВ</text><text x="18" y="465">МОРЕ ЛАДЫ</text></g>
 <path d="M739 82l10-52 10 52-10-12Z" fill="#08638a"/><text x="743" y="24" fill="#06456d">С</text>
 <g transform="translate(0,6)" fill="#075681" opacity=".68">${lands.map((_,i)=>'<path d="'+shape(i)+'"/>').join('')}</g>
 ${lands.map((name,i)=>{let [x,y]=anchors[i];return `<g role="button" tabindex="0" id="land${i}" class="land" onclick="selectLand(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();selectLand(${i})}">
 <path d="${shape(i)}"/>
 <g transform="translate(${x} ${y})" pointer-events="none"><text y="-15" class="landName">${name}</text><text y="13" class="seatValue">${weights[i]}</text><text y="36" class="margin" id="margin${i}"></text>
 <g id="attack${i}" transform="translate(52 -35)"><rect rx="9" x="-21" y="-12" width="42" height="24" fill="#bd2941" stroke="white"/><text y="6" font-size="17" id="enemy${i}"></text></g></g></g>`}).join('')}
 </svg>`
}
function signed(v){return v>0?'+'+v:v===0?'0':String(v).replace('-','−')}
function paint(d,a,preview){
 lands.forEach((name,i)=>{
  const g=$('#land'+i),s=game.selected,attack=d[4][game.history.length]
  g.setAttribute('class','land '+(a[i]>0?'us':a[i]<0?'them':'tie')+(s===i?' active':game.wide&&borders[s].includes(i)&&attack?' adjacent':''))
  g.setAttribute('aria-pressed',String(i===s))
  g.setAttribute('aria-label',name+', мест '+weights[i]+', перевес '+signed(a[i]))
  $('#margin'+i).textContent=signed(a[i])+(a[i]!==preview[i]?' → '+signed(preview[i]):'')
  $('#attack'+i).style.display=attack&&attack[0]===i?'':'none'
  $('#enemy'+i).textContent=attack&&attack[0]===i?'+'+attack[1]:''
 })
}
