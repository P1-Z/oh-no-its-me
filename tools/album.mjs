// one picture per holiday, in tools/shots/holidays: the menu, your own death, and three moments of smashed copies. First the pictures themselves:
// tools/drive.mjs tools/themes.mjs --at=menu --w=1463 --h=823 | tools/drive.mjs tools/themes.mjs --at=pop --w=1000 --h=823 | tools/drive.mjs tools/deaths.mjs --at=1.6 --w=1463 --h=823, then tools/drive.mjs tools/album.mjs --w=1800 --h=1150
import { mkdirSync } from 'node:fs'
export default async p => {
  mkdirSync('tools/shots/holidays', { recursive: true }); const names = { newyear: 'New Year', hanukkah: 'Hanukkah', christmas: 'Christmas', july4: '4 July', oktoberfest: 'Oktoberfest', halloween: 'Halloween', easter: 'Easter', valentine: 'Valentine' }
  await p.eval(`document.fonts.ready.then(()=>{window.requestAnimationFrame=()=>0;const cv=document.createElement('canvas');cv.id='album';cv.width=1800;cv.height=1150;cv.style.cssText='position:fixed;left:0;top:0;z-index:999999;width:1800px;height:1150px';document.body.append(cv);return 1})`)
  for (const [i, [id, name]] of Object.entries(names).entries()) {
    await p.eval(`(async()=>{const c=album.getContext('2d');c.fillStyle='#FFF8E8';c.fillRect(0,0,1800,1150);c.fillStyle='#141414';const say=(s,x,y,z)=>{c.font=z+'px "Darumadrop One"';c.fillText(s,x,y)};say('${name}',24,58,56);
      for(const [n,x,y,w,h,s] of [['theme-${id}-menu',20,120,870,490,'The look'],['dead-${id}-1',910,120,870,490,'When you die'],['theme-${id}-pop',20,662,577,475,'Copies burst'],['theme-${id}-pop1',611,662,577,475,'A moment later'],['theme-${id}-pop2',1203,662,577,475,'Later, and one more']]){const im=new Image();im.src='tools/shots/'+n+'.png';await im.decode();c.drawImage(im,x,y,w,h);say(s,x+4,y-12,30)}return 1})()`)
    await p.shot(`holidays/${i + 1} ${name}`); console.log('ok    ' + name)
  }
}
