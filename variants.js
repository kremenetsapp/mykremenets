const routeDirectory={
 '2-1':['Підлісці — Вербова','Зеблази раз у будні · стоянка 08:00–08:10','Зеблази'],
 '2-2':['Підлісці — Вербова','У вихідні кінцева — Вербова','Вербова'],
 '2-3':['Райлікарня — Вербова','Розворот на Вербовій','Райлікарня'],
 '13А-1':['Цукровий — Корнії / Бонівка','Будні — Корнії · вихідні — Бонівка','Бонівка'],
 '13А-3':['Цукровий — Корнії','Через Корнії 1 і 2 · розворот без посадки','Корнії'],
 '13А-4':['Цукровий — Вишнівецька','Окремі рейси від Райлікарні, до Млинівців і Жолобів','Жолоби'],
 '13Б-1':['Цукровий — Вишнівецька','Окремі заїзди у Великі Млинівці','Млинівці'],
 '13Б-2':['Цукровий — Вишнівецька','16:50 Цукровий → 17:07 Іква · назад о 17:08','Іква'],
 '13Б-3':['Цукровий — Вишнівецька','У будні також Великі Бережці, Корнії та Млинівці','В. Бережці'],
 '13Б-4':['Цукровий — Вишнівецька','Великі Млинівці · ранковий заїзд о 08:58','Млинівці']
}
function variantName(row){return row.num}
function fitTrips(rows){
 const seen=new Set(),points=[]
 for(const row of rows){
  if(!seen.has(row.path)){seen.add(row.path);points.push(...row.path)}
  for(const s of row.stops)if(s.platform&&!seen.has(s.code)){points.push(s.platform);seen.add(s.code)}
 }
 return points
}
function routeMatches(row,query){
 const q=Tu(query)
 if(!q)return true
 if(/^\d/.test(q))return Tu(row.num).startsWith(q)
 return [Ys(row),row.title,...row.stops.map(s=>s.name)].some(v=>v&&Tu(v).includes(q))
}
