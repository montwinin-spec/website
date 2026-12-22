// A closed seed surface with a recessed seam. The two faces share a roast atlas.
(()=>{
const holder=$('.beans'),canvas=holder.querySelector('canvas')
function useSequence(){
 const seeds=holder.querySelectorAll("i"), atlas=new Image()
 let frame=0,active=false,last=0
 function turn(t){
 if(!active)return
 if(!reduced.matches&&t-last>40){
 last=t
 const shift=Number($("#coffee").style.getPropertyValue("--shift"))
 seeds.forEach((b,i)=>{const index=Math.floor(8000+t*(i%2?-.003:.004)+12*shift+i*23)%80;b.style.backgroundPosition="50% "+index*100/79+"%"})
 }
 frame=requestAnimationFrame(turn)
 }
 atlas.onload=()=>{holder.classList.add("baked");new IntersectionObserver(([e])=>{active=e.isIntersecting;cancelAnimationFrame(frame);if(active)frame=requestAnimationFrame(turn)}).observe(holder)}
 atlas.src="assets/rotation.webp"
}
if(reduced.matches||navigator.connection?.saveData)return
if(matchMedia('(any-pointer:coarse)').matches){useSequence();return}
const gl=canvas.getContext('webgl',{alpha:true,antialias:true})
if(!gl||location.protocol==="file:"){useSequence();return}
const program=gl.createProgram()
function compile(type,source){
 const shader=gl.createShader(type)
 gl.shaderSource(shader,source);gl.compileShader(shader)
 gl.attachShader(program,shader)
}
compile(gl.VERTEX_SHADER,`
attribute vec2 grid;
uniform vec2 center,scale;
uniform vec3 spin;
varying vec3 normal,seed;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float x=sin(grid.x), r=cos(grid.x);
 float y=r*sin(grid.y), z=r*cos(grid.y);
 seed=vec3(x,y,z);
 float seam=y+.068+.06*sin(x*4.);
 float groove=exp(-seam*seam*125.)*max(0.,z);
 vec3 v=vec3(x,y*.61,z*.485-.108*groove-.05*max(0.,z));
 vec3 n=vec3(x,y*1.64-seam*groove*21.,z*2.);
 v.yz=turn(spin.x)*v.yz; n.yz=turn(spin.x)*n.yz;
 v.xz=turn(spin.y)*v.xz; n.xz=turn(spin.y)*n.xz;
 v.xy=turn(spin.z)*v.xy; n.xy=turn(spin.z)*n.xy;
 normal=normalize(n);
 gl_Position=vec4(center+scale*v.xy/(1.-.1*v.z),-.5*v.z,1.);
}`)
compile(gl.FRAGMENT_SHADER,`precision mediump float;
varying vec3 normal,seed;
uniform sampler2D roast;
void main(){
 vec2 uv=vec2(.5+.43*seed.x,.25-.22*seed.y);
 vec3 front=texture2D(roast,uv).rgb;
 vec3 back=texture2D(roast,uv+vec2(0.,.5)).rgb;
 vec3 color=mix(back,front,smoothstep(-.18,.18,seed.z));
 vec3 n=normalize(normal);
 vec3 key=normalize(vec3(.74,.8,.62));
 float light=.62+.6*max(0.,dot(n,key));
 float shine=pow(max(0.,dot(n,normalize(key+vec3(0.,0.,1.)))),24.);
 gl_FragColor=vec4(light*color+vec3(.15,.085,.043)*shine,1.);
}`)
gl.linkProgram(program)
if(!gl.getProgramParameter(program,gl.LINK_STATUS)){useSequence();return}
gl.useProgram(program)
let points=[]
for(let i=0;i<40;i++)for(let j=0;j<64;j++)
 for(let [dx,dy] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])points.push(((i+dx)/40-.5)*Math.PI,(j+dy)*Math.PI/32)
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW)
const pos=gl.getAttribLocation(program,'grid')
gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(pos)
const [center,scale,spin]=['center','scale','spin'].map(name=>gl.getUniformLocation(program,name))
gl.enable(gl.DEPTH_TEST)
const beans=[[-.73,.43,.117,.39,.62],[-.68,-.47,.079,-.33,-.93],[.72,.59,.082,-.43,-.64],[.762,-.28,.112,.31,.76]]
let active=false,frame,ratio=1
function size(){
 const w=holder.clientWidth,h=holder.clientHeight,d=Math.min(2,devicePixelRatio,1280/Math.max(w,h))
 canvas.width=w*d;canvas.height=h*d;gl.viewport(0,0,canvas.width,canvas.height)
 ratio=w/h
}
function draw(ms){
 if(!active)return
 const t=ms*.001,travel=Number($('#coffee').style.getPropertyValue('--shift'))
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 beans.forEach(([x,y,r,speed,az],i)=>{
 const amplitude=Math.min(1,1/ratio)
 const shift=t*speed+i*1.51+travel*1.7
 gl.uniform2f(center,x+.028*Math.sin(shift),y+.071*Math.sin(shift*1.34)+travel*(i%2?.13:.23))
 gl.uniform2f(scale,r*amplitude,r*ratio*amplitude)
 gl.uniform3f(spin,shift,.36*Math.cos(shift*.73),az+.27*Math.sin(shift)+travel*.52)
 gl.drawArrays(gl.TRIANGLES,0,points.length/2)
 })
 frame=requestAnimationFrame(draw)
}
let visible=false
function update(){
 cancelAnimationFrame(frame);active=visible&&!reduced.matches&&!document.hidden&&!gl.isContextLost()
 holder.classList.toggle('on',active)
 if(active)frame=requestAnimationFrame(draw)
}
const atlas=new Image()
atlas.onload=()=>{
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 if(gl.getError()){useSequence();return}
 size();new ResizeObserver(size).observe(holder)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe(holder)
 document.addEventListener('visibilitychange',update)
 canvas.addEventListener('webglcontextlost',update)
 reduced.addEventListener('change',update)
}
atlas.src='assets/roast.webp'
})()
