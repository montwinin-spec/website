// The photo stays in the document throughout loading, scrolling and interaction.
(()=>{
 const stage=document.querySelector('.stage')
 const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
 stage.addEventListener('pointermove',event=>{
   if(!fine.matches)return
   const rect=stage.getBoundingClientRect()
   stage.style.setProperty('--turn',((event.clientX-rect.left)/rect.width-.5)*18+'deg')
 })
 stage.addEventListener('pointerleave',()=>stage.style.removeProperty('--turn'))
})()
