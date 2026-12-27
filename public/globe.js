import {geoOrthographic,geoGraticule10,geoPath,geoDistance,feature} from './assets/geo.js'
export 
async function makeMap($){
 const [atlas,world,small]=await Promise.all(['goals','world','low'].map(x=>fetch(`assets/${x}.json`).then(r=>r.json())))
 const {cities,matches}=atlas
 const earth=feature(world,world.objects.countries),low=feature(small,small.objects.countries)
 const canvas=$('#globe'),ctx=canvas.getContext('2d'),stamp=$('#tag'),title=$('#total'),list=$('#list'),query=$('#q'),team=$('#team')
 const flatten=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[-’]/g,' ')
 const data=matches.map(([date,club,opp,mins,city,first])=>({date,club,opp,mins,city,first,key:flatten([date,club,opp,city,cities[city][0]].join(' '))}))
 const projection=geoOrthographic().precision(.5),path=geoPath(projection,ctx),grid=geoGraticule10()
 let w,h,cx,cy,r,lon=12,lat=31,zoom=1,selected=null,groups=[],markers=[],active=null
 const sum=a=>a.reduce((n,v)=>n+v.mins.length,0)
 const count=n=>`${n} goal${n===1?'':'s'}`
 const dateFmt=new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 function size(){
  w=canvas.clientWidth;h=canvas.clientHeight
  const dpr=Math.min(2,devicePixelRatio)
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  ctx.setTransform(dpr,0,0,dpr,0,0)
  cx=w/2;cy=(h-30)/2;r=Math.min(w*.47,(h-42)*.485)
  projection.translate([cx,cy]).clipExtent([[0,0],[w,h]])
  draw()
 }
 function point(x,y,r,fill){
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill()
 }
 function draw(moving=false){
  if(!r||r<1)return
  const R=r*zoom
  projection.rotate([-lon,-lat,0]).scale(R)
  ctx.clearRect(0,0,w,h)
  const ocean=ctx.createRadialGradient(cx-r*.35,cy-r*.4,0,cx,cy,R)
  ocean.addColorStop(0,'#23272d');ocean.addColorStop(.7,'#0d1015');ocean.addColorStop(1,'#050609')
  ctx.save();ctx.shadowColor='#aacdf926';ctx.shadowBlur=23;point(cx,cy,R,ocean);ctx.restore()
  ctx.strokeStyle='#8a919c';ctx.lineWidth=.8;ctx.stroke()
  ctx.beginPath();path(grid);ctx.lineWidth=.48;ctx.strokeStyle='#a9bdd025';ctx.stroke()
  ctx.beginPath();path(moving?low:earth);ctx.fillStyle='#42474e';ctx.fill();ctx.strokeStyle='#13171b';ctx.lineWidth=.6;ctx.stroke()
  const sheen=ctx.createRadialGradient(cx,cy,R*.6,cx,cy,R)
  sheen.addColorStop(0,'#0000');sheen.addColorStop(.95,'#01020582');sheen.addColorStop(1,'#64738655')
  point(cx,cy,R,sheen)
  markers=[]
  for(const g of groups){
   if(geoDistance([lon,lat],g.pos)>Math.PI/2)continue
   const [x,y]=projection(g.pos)
   if(x<0||x>w||y<0||y>h)continue
   markers.push({g,x,y,r:2.7+Math.min(5,Math.log2(g.goals)*.6)})
  }
  for(const m of [...markers].reverse()){
   point(m.x,m.y,m.r*2.2,'#efbb5a28');point(m.x,m.y,m.r,'#e7b86d')
   ctx.strokeStyle='#36241088';ctx.lineWidth=.85;ctx.stroke()
  }
  const mark=markers.find(p=>p.g.city===selected)
  if(mark)point(mark.x,mark.y,mark.r+1,'white')
  tag(mark)
 }
 function tag(m){
  stamp.hidden=!m
  if(!m)return
  stamp.textContent=`${m.g.city} · ${m.g.goals}`
  const dx=stamp.offsetWidth/2+5
  stamp.style.left=Math.max(dx,Math.min(w-dx,m.x))+'px'
  stamp.style.top=(m.y<48?m.y+58:m.y)+'px'
 }
 let frame
 function fly(x,y,z=zoom){
  cancelAnimationFrame(frame)
  const start=performance.now(),a=lon,b=lat,c=zoom,delta=((x-a+540)%360)-180
  function step(t){
   const p=reduce.matches?1:Math.max(0,Math.min(1,(t-start)/510)),e=1-(1-p)**3
   lon=a+delta*e;lat=b+(y-b)*e;zoom=c+(z-c)*e
   if(p===1){lon=x;lat=y;zoom=z}
   draw(p!==1);if(p<1)frame=requestAnimationFrame(step)
  }
  frame=requestAnimationFrame(step)
 }
 function render(){
  list.scrollTop=0
  const g=groups.find(g=>g.city===selected)
  if(g){
   title.innerHTML=`<span>${g.city} · ${count(g.goals)}</span><button class="link" id="back">All cities</button>`
   $('#back').onclick=()=>{selected=active=null;render();fly(12,31,1)}
   const rows=[...g.rows].reverse()
   if(active)rows.sort((a,b)=>(b.date===active)-(a.date===active))
   list.innerHTML=rows.map(m=>`<div class="row"${active===m.date?' style="background:#e7c38313"':''}><span>${m.club} vs ${m.opp}<small>${dateFmt.format(new Date(m.date))} · #${m.first}${m.mins.length>1?'–'+(m.first+m.mins.length-1):''}</small></span><b>${m.mins.map(n=>n+'′').join(' ')}</b></div>`).join('')
  }else{
   title.textContent=`${count(groups.reduce((n,c)=>n+c.goals,0))} · ${groups.length} ${groups.length===1?'city':'cities'}`
   list.innerHTML=groups.map((g,i)=>`<button class="row" data-i="${i}"><span>${g.city}<small>${g.country}</small></span><b>${g.goals}</b></button>`).join('')||'<p class="note">No matches found. Try a different city, opponent or year.</p>'
  }
 }
 function select(g,when=null){selected=g.city;active=when;render();fly(...g.pos,Math.max(zoom,2.8))}
 function filter(recenter=true){
  const key=flatten(query.value.trim()), byCity=new Map()
  data.forEach(m=>{
   if((team.value&&team.value!==m.club)||!m.key.includes(key))return
   if(!byCity.has(m.city))byCity.set(m.city,[])
   byCity.get(m.city).push(m)
  })
  groups=[...byCity].map(([city,rows])=>({city,rows,goals:sum(rows),country:cities[city][0],pos:cities[city].slice(1)})).sort((a,b)=>b.goals-a.goals||a.city.localeCompare(b.city))
  selected=active=null;render()
  if(recenter&&groups.length&&(team.value||key))fly(...groups[0].pos,1)
  else if(recenter)fly(12,31,1)
  else draw()
 }
 list.onclick=e=>{let b=e.target.closest('[data-i]');if(b)select(groups[b.dataset.i])}
 query.oninput=()=>filter();team.onchange=()=>filter()
 $('#reset').onclick=()=>{team.value='';query.value='';filter()}
 $('#home').onclick=()=>{selected=active=null;render();fly(12,31,1)}
 function scale(k){fly(lon,lat,Math.max(1,Math.min(40,zoom*k)))}
 $('#zin').onclick=()=>scale(1.8);$('#zout').onclick=()=>scale(1/1.8)
 const clamp=n=>Math.min(87,Math.max(-87,n))
 canvas.onkeydown=e=>{
  const dx={ArrowRight:1,ArrowLeft:-1}[e.key]||0,dy={ArrowUp:1,ArrowDown:-1}[e.key]||0
  if(dx||dy){e.preventDefault();fly(lon+dx*14/zoom,clamp(lat+dy*14/zoom))}
  if(e.key==='+'||e.key==='=')scale(1.8)
  if(e.key==='-')scale(1/1.8)
 }
 function nearest(ev){
  let b=canvas.getBoundingClientRect(),x=ev.clientX-b.left,y=ev.clientY-b.top
  return markers.map(p=>[Math.hypot(p.x-x,p.y-y),p]).filter(([d,m])=>d<Math.max(m.r*2,14)).sort(([a],[b])=>a-b)[0]?.[1]
 }
 let drag=null,moved=false
 canvas.onpointerdown=e=>{
  if(drag)return
  cancelAnimationFrame(frame);canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,a:lon,b:lat,id:e.pointerId};moved=false
 }
 canvas.onpointermove=e=>{
  if(drag){
   if(drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   moved||=Math.hypot(dx,dy)>4
   if(!moved)return
   lon=(drag.a-dx*75/(r*zoom*Math.max(.38,Math.cos(drag.b*Math.PI/180)))+540)%360-180
   lat=clamp(drag.b+dy*75/(r*zoom));draw(true)
  }else if(e.pointerType==='mouse'){
   const m=nearest(e);canvas.style.cursor=m?'pointer':'grab'
   tag(m||markers.find(p=>p.g.city===selected))
  }
 }
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  drag=null
  let m=!moved&&nearest(e)
  if(m)select(m.g);else draw()
 }
 canvas.onpointercancel=()=>{drag=null;draw()}
 canvas.onpointerleave=()=>{if(!drag)tag(markers.find(p=>p.g.city===selected))}
 filter(false);size();new ResizeObserver(size).observe(canvas)
 return date=>{
  team.value='';query.value='';filter(false)
  const m=data.find(row=>row.date===date)
  if(m)select(groups.find(g=>g.city===m.city),date)
 }
}

