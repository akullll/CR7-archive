import {games} from './fixtures.js'
import {makeMap} from './globe.js'
import {studio} from './poster.js'

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const header=$('header'),links=all('nav a'),menu=$('#menu'),sections=links.map(a=>$(a.hash))
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
function closeMenu(open=false){header.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
document.addEventListener('click',e=>closeMenu(menu.contains(e.target)&&!header.classList.contains('open')))
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
let running=false
function scrollUpdate(){
 running=false
 header.classList.toggle('solid',scrollY>42)
 const current=sections.findLastIndex(el=>el.getBoundingClientRect().top<=innerHeight*.37)
 links.forEach((link,i)=>i===current?link.setAttribute('aria-current','location'):link.removeAttribute('aria-current'))
 $('#progress').style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight)})`
 if(!reduced.matches){
  const p=Math.max(0,Math.min(1,scrollY/$('#overview').offsetHeight))
  $('.copy').style.transform=`translateY(${-p*90}px)`
  $('.copy').style.opacity=1-Math.min(1,p*1.5)
  $('.floor').style.opacity=1-Math.min(1,p*3)
  $('.floor').style.visibility=p>.34?'hidden':'visible'
 }
}
addEventListener('scroll',()=>{if(!running){running=true;requestAnimationFrame(scrollUpdate)}},{passive:true})
addEventListener('resize',scrollUpdate)
const io=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}
},{rootMargin:'0px 0px -6% 0px'})
document.documentElement.classList.add('js')
all('section').forEach(el=>io.observe(el))
const photos={madrid:['Real Madrid','2009 – 2018'],united:['Manchester United','2003 – 2009'],portugal:['Portugal','2003 – 2026']}
let key='madrid'
all('#picks button').forEach(b=>b.onclick=()=>{
 key=b.dataset.key
 const [club,years]=photos[key]
 $('#caption').innerHTML=`${club}<small>${years}</small>`
 $('#hero').src=`assets/${key}.webp`;$('#hero').alt=`Cristiano Ronaldo · ${club}`
 all('#picks button').forEach(e=>e.setAttribute('aria-pressed',e===b))
})
all('.x').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.onclick=e=>{
 if(e.target!==d)return
 const r=d.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()
})
all('[data-sources]').forEach(el=>el.onclick=()=>$('#sources').showModal())
all('#sources a').forEach(a=>{a.target='_blank';a.rel='noopener'})
const open=studio($,all,photos)
all('[data-studio]').forEach(b=>b.onclick=()=>open(key))
const eras=[
 ['2002','Lisbon · Sporting CP','The first two','A boy from Funchal made his name in Lisbon. At 17, Ronaldo ran through the Moreirense defence for his first senior goal, then headed in another in stoppage time.','era0','2002-10-07'],
 ['2003','Manchester United · 2003 – 2009','The number seven','The teenager took the shirt once worn by George Best, Eric Cantona and David Beckham. Five years later, he scored 42 goals in one season and won his first Ballon d’Or.','united','2008-05-21'],
 ['2009','Real Madrid · 2009 – 2018','The Madrid years','Nine seasons, 438 appearances and more than a goal a game. He left as Madrid’s record scorer, with four Champions League titles and a standing ovation from the crowd in Turin.','madrid','2018-04-03'],
 ['2016','Portugal · European Championship','For Portugal','The captain scored against Wales to send Portugal to the final. An early injury left him urging his teammates on from the touchline as Éder scored the winner in extra time.','portugal','2016-07-06'],
 ['2018','Juventus · 2018 – 2021','A new home in Turin','The fans who had applauded his overhead kick now had him on their side. He scored 101 goals for Juventus, including all three in a comeback against Atlético Madrid.','era1','2019-03-12'],
 ['2021','Manchester United · 2021 – 2022','Back at Old Trafford','Twelve years after leaving for Madrid, he pulled on the red number seven again. Two goals against Newcastle on his return gave United a 4–1 win.','united','2021-09-11'],
 ['2023','Al Nassr · Saudi Arabia','A Riyadh record','His first Saudi league goal came from the penalty spot against Al Fateh. In his first full campaign, he set a league record with 35 goals in the 2023/24 season.','era2','2023-02-03'],
 ['2026','Portugal · 2003 – 2026','The last World Cup','In his sixth World Cup, Ronaldo scored twice in Houston and once in Toronto. He retired from international football with 146 goals for Portugal and three senior trophies.','portugal','2026-07-02']
]
const onMap=d=>`<button class="pill" data-day="${d}"><svg><use href="#earth"/></svg>View on goal map</button>`
const rail=$('#rail')
rail.innerHTML=eras.map(e=>`<button>${e[0]}</button>`).join('')
function era(i,center=false){
 const [,kicker,title,body,img,date]=eras[i],buttons=all('#rail button')
 buttons.forEach((b,n)=>b.setAttribute('aria-pressed',i===n))
 if(center)rail.scrollTo({left:buttons[i].offsetLeft+buttons[i].offsetWidth/2-rail.clientWidth/2,behavior:reduced.matches?'instant':'smooth'})
 $('#era').innerHTML=`<img class="${img.startsWith('era')?'narrow':''}" src="assets/${img}.webp" alt="" loading="lazy"><div><span class="eyebrow">${kicker}</span><h3>${title}</h3><p>${body}</p>${onMap(date)}</div>`
}
all('#rail button').forEach((b,i)=>b.onclick=()=>era(i,true));era(0)
const stories=[
 ['Turin','3 April 2018','The bicycle kick','Juventus 0–3 Real Madrid','Champions League quarter-final','Ronaldo had already scored once when Dani Carvajal lifted a cross behind him. He leaned back, swung his right foot above his head and sent the ball past Gianluigi Buffon. Juventus fans stood to applaud. Three months later, he joined their club.','2018-04-03'],
 ['Sochi','15 June 2018','Three against Spain','Portugal 3–3 Spain','World Cup group stage','A penalty and a left-footed shot put Ronaldo on two goals by half-time. With Spain leading 3–2 in the 88th minute, he curled a free kick over the wall and into the top corner. Portugal had a point and Ronaldo had his first World Cup hat-trick.','2018-06-15'],
 ['Moscow','21 May 2008','A first European crown','Manchester United 1–1 Chelsea','Champions League final · United won 6–5 on penalties','Ronaldo rose above Michael Essien to head in Wes Brown’s cross. Chelsea equalised before the break. In the shootout, Petr Čech saved Ronaldo’s kick, but Edwin van der Sar stopped Nicolas Anelka to bring the cup back to Manchester.','2008-05-21'],
 ['Madrid','12 April 2016','The comeback','Real Madrid 3–0 Wolfsburg','Champions League quarter-final','Madrid came home two goals down from Germany. In the 16th minute Ronaldo turned in a low cross. A minute later he headed in a corner. His 77th-minute free kick slipped through the wall and sent Madrid into the semi-finals, 3–2 on aggregate.','2016-04-12']
]
$('#stories').innerHTML=stories.map(([city,date,title,score],i)=>`<button aria-label="${title}. ${score}"><img loading="lazy" alt="" src="assets/match${i}.webp"><small>${city} · ${date}</small><strong>${title}</strong><span class="round">+</span></button>`).join('')
all('#stories button').forEach((b,i)=>b.onclick=()=>{
 const [city,date,title,score,comp,body,when]=stories[i]
 $('article').innerHTML=`<img src="assets/match${i}.webp" alt=""><div class="pad"><span class="eyebrow">${city} · ${date}</span><h3 id="storyTitle">${title}</h3><h4>${score}</h4><p>${comp}</p><br><p>${body}</p>${onMap(when)}</div>`
 $('#story').showModal();$('#story').scrollTop=0
})
const awards=[
 [5,'Ballons d’Or','2008, 2013, 2014, 2016 and 2017. The first came with Manchester United, the other four with Real Madrid.'],
 [5,'Champions Leagues','Manchester United in 2008. Real Madrid in 2014, 2016, 2017 and 2018. Ronaldo scored in the finals in Moscow, Lisbon and Cardiff.'],
 [4,'European Golden Shoes','2007/08 with Manchester United, then 2010/11, 2013/14 and 2014/15 with Real Madrid. He shared the 2013/14 award with Luis Suárez.'],
 [7,'League titles in England, Spain & Italy','Three Premier League titles with Manchester United, two La Liga titles with Real Madrid and two Serie A titles with Juventus.'],
 [3,'Portugal trophies','The 2016 European Championship and the 2019 and 2025 Nations League titles. He scored Portugal’s second equaliser against Spain in the 2025 final.'],
 [140,'Champions League goals','A competition record across 183 appearances. He scored 21 for Manchester United, 105 for Real Madrid and 14 for Juventus, excluding qualifiers.']
]
$('#awards').innerHTML=awards.map(([n,t,d],i)=>`<details name="award" ${!i?'open':''}><summary><b>${n}</b>${t}</summary><p>${d}</p></details>`).join('')
let map
const getMap=()=>map??=makeMap($).catch(()=>{$('#total').textContent='Couldn’t load the map. Refresh to try again.'})
const lazy=new IntersectionObserver(([e])=>{if(e.isIntersecting){getMap();lazy.disconnect()}},{rootMargin:"900px"})
lazy.observe($('#goals'))
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-day]')
 if(!b)return
 $('#story').close()
 location.hash='goals'
 const jump=await getMap();jump?.(b.dataset.day)
})
const zone=$('#zone'),toggle=$('#more')
const calendar=games.map(([day,hour,name,cup],id)=>({
 id,name,cup,hour,date:new Date(day+'T'+(hour||'12:00')+':00+01:00'),
 end:+new Date(day+'T'+(hour?hour+':00':'23:59:59')+(day<'2027-03-28'?'+01:00':'+02:00'))
}))
let current=null,expanded=false,until=0
function pretty(m){
 const timeZone=m.hour?(zone.value==='local'?Intl.DateTimeFormat().resolvedOptions().timeZone:zone.value):'Europe/Madrid'
 const day=m.date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone})
 const value=m.date.toLocaleTimeString('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 return [day,m.hour?value+(zone.value==='Asia/Kolkata'?' IST':zone.value==='Europe/Madrid'?' CET':' local'):'Time TBC']
}
function render(){
 const upcoming=calendar.filter(m=>m.end>Date.now()),m=upcoming.find(m=>m.id===current)||upcoming[0]
 toggle.hidden=upcoming.length<=5
 if(!m){$('#feature').innerHTML='<p>These fixtures have passed. Visit the official schedule for the next match.</p>';$('#schedule').replaceChildren();until=Infinity;return}
 until=upcoming[0].end;current=m.id
 const [day,time]=pretty(m)
 $('#feature').innerHTML=`<div><span class="eyebrow">${m===upcoming[0]?'Next match':'Upcoming match'} · ${m.cup}</span><h3>${m.name}</h3><p>${day} 2027 · ${time}</p></div>`+
 (m.hour?`<div id="timer" role="timer" aria-label="Time to kick-off">${['Days','Hours','Min','Sec'].map(u=>`<div><strong>00</strong><small>${u}</small></div>`).join('')}</div>`:'<p>Kick-off time to be confirmed.</p>')
 toggle.textContent=expanded?'Show fewer fixtures':'Show all fixtures'
 toggle.setAttribute('aria-expanded',expanded)
 $('#schedule').innerHTML=upcoming.slice(0,expanded?undefined:5).map(m=>{
  const [date,time]=pretty(m)
  return `<button class="row fixture" data-id="${m.id}" aria-pressed="${m.id===current}"><span>${date}<small>${time}</small></span><strong>${m.name}</strong><span class="comp">${m.cup}</span></button>`
 }).join('')
 tick()
}
function tick(){
 if(until<=Date.now()){render();return}
 const m=calendar[current]
 if(!m?.hour)return
 const t=Math.max(0,Math.floor((m.end-Date.now())/1000))
 const nums=[Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60]
 all('#timer strong').forEach((e,i)=>{e.textContent=String(nums[i]).padStart(2,'0')})
}
$('#schedule').onclick=e=>{
 const b=e.target.closest('.fixture')
 if(b){current=+b.dataset.id;render();$('#feature').scrollIntoView({block:'nearest'});$(`[data-id="${current}"]`).focus({preventScroll:true})}
}
toggle.onclick=()=>{expanded=!expanded;render();if(!expanded)$('#fixtures').scrollIntoView()}
zone.onchange=render
render();setInterval(tick,1000);scrollUpdate()

