const challenges=[
 ['Решающий округ',1,[3,6,8],4,'Каждый округ даёт одно место. Равенства голосов недостаточно.'],
 ['Две победы',2,[5,2,7,3],6,'Большой перевес в одном округе не даёт второго мандата.'],
 ['Удержать преимущество',3,[0,5,2,7,4],7,'В округе, где вы уже впереди, можно обойтись без дополнительных голосов.'],
 ['Цена ничьей',3,[4,1,6,2,8],7,'Если голоса разделились поровну, ещё одного голоса хватит для победы.'],
 ['Три соперника',3,[7,3,6,2,5,8],10,'Для победы достаточно обойти самого сильного соперника.'],
 ['Плотная гонка',4,[4,7,2,5,3,6],14,'Сравните, сколько голосов отделяет каждого кандидата от первого места.'],
 ['Два опорных округа',5,[0,8,3,5,0,6,4],12,'Сначала учтите места, которые ваши кандидаты уже выигрывают.'],
 ['Последний резерв',5,[6,2,7,4,3,8,5,9],20,'Сопоставьте стоимость пятого места с оставшимся резервом.'],
 ['Девять округов',6,[1,7,5,8,3,9,2,6,4],21,'Проверьте, где можно снять лишние голоса, сохранив лидерство.'],
 ['Большинство',7,[8,4,6,3,9,5,2,10,7,1],28,'Соберите большинство с минимальным перевесом в решающих округах.']
]
const districts=['Озёрный','Северный','Речной','Заводской','Степной','Горный','Центральный','Портовый','Лесной','Пригородный']
const game={level:0,wins:0,tries:0,finished:false,alloc:[],checked:false}
function grade(w){return w>=9?5:w>=7?4:w>=5?3:2}
function chamber(seats,unknown){
 let dots='',i=0
 for(let r=0;r<10;r++){
  const count=27+4*r
  for(let j=0;j<count;j++){
   const a=Math.PI*(1-j/(count-1)),radius=94+13*r
   const x=224+radius*Math.cos(a),y=224-radius*Math.sin(a)
   dots+='<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4.5" fill="'+(i<seats?'#abef50':i<seats+unknown?'#ffd35c':'#89c2e5')+'"/>'
   i++
  }
 }
 return '<svg viewBox="0 0 448 238" aria-label="Распределение 450 мест" role="img">'+dots+'<text x="224" y="193" fill="white" text-anchor="middle" font-size="38" font-weight="bold">'+seats+'</text><text x="224" y="221" fill="white" text-anchor="middle" font-size="16">из 450</text></svg>'
}
function levelData(l){
 const [title,need,costs,budget,tip]=challenges[l]
 const list=106+(l*7)%16,base=226-need
 const rows=costs.map((cost,i)=>{
  let ours=14+(l*7+i*5)%17
  return {name:districts[i],ours,other:ours+cost-1,third:l>=4?ours-3-i%4:0}
 })
 return {title,need,budget,tip,list,base,rows}
}
function tally(d,values){
 const won=d.rows.filter((r,i)=>r.ours+values[i]>r.other).length
 const left=d.budget-values.reduce((a,b)=>a+b,0)
 return {won,left,seats:d.base+won,win:won>=d.need&&left>=0}
}
