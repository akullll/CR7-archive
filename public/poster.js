export 
function studio($,all,photos){
 const dlg=$('#maker'),out=$('#poster'),title=$('#titleText'),caption=$('#subText'),btn=$('#download'),res=$('#resolution')
 const sizes=[[3840,2160],[2160,3840],[3508,4961]]
 let key='madrid',size=0,style=0,img=null,custom=null,raf=0,sign
 const load=async url=>{let a=new Image();a.src=url;await a.decode();return a}
 let fonts=Promise.all([document.fonts.load('400 104px Anton'),document.fonts.load('600 20px Inter'),load('assets/signature.svg').then(i=>sign=i)])
 $('#art').innerHTML=$('#picks').innerHTML+`<button title="Choose a photo from your device" aria-label="Choose a photo from your device" data-key="custom" style="font-size:1.55rem">+</button><input id="myPhoto" type="file" hidden accept="image/jpeg,image/png,image/webp">`
 const position=document.createElement('div')
 position.innerHTML='<label for="position">Photo position</label><input id="position" type="range" min="0" max="100" value="50" style="accent-color:#e7c383;height:20px;padding:0">'
 position.hidden=true;$('#typeControl').before(position)
 const pos=$('#position')
 function paint(canvas,scale){
  const [ow,oh]=sizes[size],w=canvas.width=Math.round(ow*scale),h=canvas.height=Math.round(oh*scale),c=canvas.getContext('2d')
  const mobile=size!==0,noir=style===1,plain=style===2
  const factor=Math.max(w/img.naturalWidth,h/img.naturalHeight),sw=img.naturalWidth*factor,sh=img.naturalHeight*factor
  const x=key==='custom'?+pos.value/100:({madrid:size===1?.674:.735,united:.796,portugal:.915}[key])
  const y=key==='custom'?+pos.value/100:.15
  c.fillStyle='#101010';c.fillRect(0,0,w,h)
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  if(noir)c.filter='grayscale(100%) contrast(115%)'
  c.drawImage(img,(w-sw)*x,(h-sh)*y,sw,sh);c.filter='none'
  if(plain)return
  const grad=mobile?c.createLinearGradient(0,h*.36,0,h):c.createLinearGradient(w*.69,0,0,0)
  grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(.75,'rgba(0,0,0,.68)');grad.addColorStop(1,'rgba(0,0,0,.85)')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  const sx=w*.067,base=mobile?h*.847:h*.605,avail=mobile?w*.865:w*.445
  const name=title.value.trim().toUpperCase(),desc=caption.value.trim().toUpperCase()
  function fit(text,font,max,family,weight=400,tracking=0){
   c.font=`${weight} ${font}px ${family}`;c.letterSpacing=`${font*tracking}px`
   const f=font*Math.min(1,max/Math.max(1,c.measureText(text).width))
   c.font=`${weight} ${f}px ${family}`;c.letterSpacing=`${f*tracking}px`
   return f
  }
  const fs=fit(name,mobile?w*.26:w*.145,avail,'Anton',400,-.022)
  c.fillStyle='#fafafa';c.fillText(name,sx,base)
  const labelY=name?base-fs*.95:base-h*.035,unit=mobile?w*.036:w*.019
  c.fillStyle=noir?'white':'#edc981'
  fit('CR7',unit,avail,'Inter',750,.14)
  c.fillText('CR7',sx,labelY);c.fillRect(sx+unit*2.9,labelY-unit*.4,unit*2.65,unit*.048)
  fit(desc,mobile?w*.03:w*.013,avail,'Inter',550,.14)
  c.fillStyle='#fff';c.fillText(desc,sx,base+(mobile?h*.05:h*.071))
  if(!noir&&sign&&name){
   const sigW=mobile?w*.31:w*.17
   c.drawImage(sign,sx+avail-sigW*.9,base-sigW*.36,sigW,sigW*143/333)
  }
  if(noir){c.lineWidth=w*.003;c.strokeStyle='#ffffffac';c.strokeRect(w*.032,w*.032,w*.936,h-w*.064)}
 }
 function preview(){
  cancelAnimationFrame(raf)
  const [w,h]=sizes[size]
  res.textContent=`${w} × ${h} px · ${size===2?'A3 at 300 ppi':'4K wallpaper'}`
  if(img)raf=requestAnimationFrame(()=>{if(img)paint(out,1420/Math.max(w,h))})
 }
 async function choose(k){
  key=k;img=null;btn.disabled=true
  all('#art button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.key===k))
  position.hidden=k!=='custom'
  if(!caption.dataset.typed)caption.value=photos[k]?photos[k].join('   /   '):'Cristiano Ronaldo'
  try{
   const [asset]=await Promise.all([k==='custom'?custom:load(`assets/${k}.webp`),fonts])
   if(key!==k)return
   img=asset;preview();btn.disabled=false
  }catch{res.textContent='Couldn’t load this artwork. Choose another photo.'}
 }
 $('#art').onclick=e=>{
  const b=e.target.closest('[data-key]')
  if(!b)return
  if(b.dataset.key==='custom')$('#myPhoto').click()
  else choose(b.dataset.key)
 }
 $('#myPhoto').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  const url=URL.createObjectURL(file)
  try{custom=await load(url);pos.value=50;choose('custom')}
  catch{res.textContent='Please select a JPEG, PNG or WebP image.'}
  finally{URL.revokeObjectURL(url);e.target.value=''}
 }
 for(const group of ['formats','styles']){
  const buttons=all('#'+group+' button')
  buttons.forEach((b,i)=>b.onclick=()=>{
   buttons.forEach(el=>el.setAttribute('aria-pressed',el===b))
   if(group==='formats')size=i
   else {style=i;$('#typeControl').hidden=style===2}
   preview()
  })
 }
 title.oninput=pos.oninput=preview
 caption.oninput=()=>{caption.dataset.typed='yes';preview()}
 btn.onclick=async()=>{
  if(!img)return
  btn.disabled=true;btn.textContent='Preparing PNG…'
  const full=document.createElement('canvas'),file=`CR7-${key}-${['desktop','phone','A3'][size]}.png`
  try{
   paint(full,1)
   const blob=await new Promise(resolve=>full.toBlob(resolve,'image/png'))
   if(!blob)throw new Error('Encoding failed')
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob);link.download=file
   document.body.append(link);link.click();link.remove()
   setTimeout(()=>URL.revokeObjectURL(link.href),60000)
   res.textContent=`${file} · ${full.width} × ${full.height} px`
  }catch{res.textContent='Export failed. Close other tabs and try again.'}
  finally{full.width=full.height=1;btn.disabled=false;btn.textContent='Download PNG'}
 }
 return k=>{dlg.showModal();dlg.scrollTop=0;choose(k)}
}

