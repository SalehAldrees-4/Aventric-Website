// The O and the two service surfaces are sections of one moving liquid field.
// Only the material is cached. Every silhouette is sampled at display size.
(()=>{
 const entry=window.avEntry;
 if(!entry?.metal)return;
 let canvas=$('#mercury');
 const section=$('#scope'),slots=$$('.solution-deck .solution');
 const {min,max,floor,abs,sqrt,sin,cos,PI}=Math;
 const smooth=(a,b,x)=>ease(clamp((x-a)/(b-a)));
 const N=512;
 // A curved light tent, indexed by surface direction and depth below the
 // silhouette. The dark blue horizon is narrow to keep the centre legible.
 function studio(pixels,first,last){
   const stops=[
     [0,44,54,93],[.009,127,143,186],[.017,238,247,255],[.024,255,255,255],
     [.039,126,143,192],[.052,37,49,107],[.064,9,17,52],[.075,24,36,100],
     [.083,76,110,195],[.096,196,220,255],[.107,252,255,255],[.123,255,255,255],
     [.15,203,213,236],[.196,165,178,208],[.223,186,199,225],
     [.29,232,238,251],[.43,245,248,255],[.68,250,251,255],[1,249,251,255]
   ];
   for(let i=first;i<last;i++){
     // Unwrap the diamond mapping without a trigonometric lookup per pixel.
     const x=1-abs(4*i/N-2),y=(1-abs(x))*(i<N/2?-1:1);
     const a=Math.atan2(y,x);
     const width=.92+.22*cos(3*a-.8)+.27*sin(2*a+.7)+.13*cos(a-1.2);
     const shine=(c,w)=>Math.exp((cos(a-c)-1)/(w*w));
     const light=clamp(.86*shine(-2.42,.29)+shine(-.52,.18)+.99*shine(1.03,.13)+.72*shine(2.92,.11));
     const black=.33*shine(.37,.33)+.49*shine(1.88,.27)+.32*shine(-1.39,.17);
     const lift=shine(-1.91,.47)+.8*shine(.9,.41);
     const strip=shine(-2.86,.58)+shine(.69,.31);
     const band=.131+.025*sin(3*a)+.024*cos(a+1.5);
     const v=.5+.5*sin(a*2+1.2);
     let j=1;
     for(let k=0;k<N;k++){
       const f=k/(N-1),q=min(1,f/width);
       while(q>stops[j][0])j++;
       const start=stops[j-1],end=stops[j],ratio=(q-start[0])/(end[0]-start[0]);
       const t=mix(ratio,ease(ratio),.36);
       const rim=smooth(.32,.02,f),sweep=max(0,1-abs(q-band)/(.008+.027*v));
       const white=clamp(light*rim*.79+strip*ease(sweep)*.93+lift*smooth(.5,.19,f)*.28);
       const dim=1-black*(.33*rim+.66*smooth(.245,.12,q))-.066*v*sin(PI*f);
       const frost=smooth(.67,.99,f)+.69*shineCenter(f)*v*(1-smooth(.64,.96,f));
       const channel=(n,base)=>min(255,max(0,mix(mix(mix(start[n],end[n],t)*dim,255,white),base,frost)))|0;
       pixels[k*N+i]=0xff000000|(channel(3,255)<<16)|(channel(2,248)<<8)|channel(1,245);
     }
   }
   pearl(pixels,first,last);
 }
 function shineCenter(f){return smooth(.32,.96,f)}
 // A rippling layer of silver over a clear interior. The strip nearer the
 // camera is narrow, with much broader blue and violet reflections underneath.
 function pearl(pixels,first,last){
   for(let i=first;i<last;i++){
     const x=1-abs(4*i/N-2),y=(1-abs(x))*(i<N/2?-1:1);
     const a=Math.atan2(y,x),u=cos(a*3-.45),v=sin(a*4+1.8);
     const sky=.5+.5*cos(2*a+.65),hot=.5+.5*cos(5*a+1.2);
     const rim=.052+.014*u+.009*cos(4*a);
     const band=.144+.032*sin(2*a+.8)+.012*v;
     const soft=.27+.045*cos(3*a)+.026*v;
     const tide=.51+.08*sin(2*a-.32)+.062*cos(2*a);
     const crest=.5+.5*sin(3*a+.5);
     const gleam=.5+.5*cos(3*a+2.45);
     const arc=.5+.5*sin(4*a-.1);
     const dark=.5+.5*sin(a-.34);
     const pulse=(x,w)=>{const q=x/w;return 1/(1+q*q)};
     for(let j=0;j<N;j++){
       const d=j/(N-1),edge=1-smooth(0,.025,d);
       const silver=(.38+.76*dark)*pulse(d-rim,.024+.01*v)
                  +(.16+.51*gleam)*pulse(d-rim-.022,.009)
                  +(.14+.54*sky)*pulse(d-band,.048+.012*u)
                  +.19*crest*pulse(d-soft,.078)+.1*hot*pulse(d-tide,.105);
       const light=(.63+.31*hot)*pulse(d-.02,.01)+.9*gleam*pulse(d-rim-.05,.018)
                  +(.35+.48*arc)*pulse(d-band-.063,.05)
                  +.27*pulse(d-soft-.094,.095)+.18*sky*pulse(d-tide+.07,.083);
       const blue=(.31+.41*crest)*pulse(d-band+.024,.118)+.29*hot*pulse(d-soft,.11);
       const lilac=(.19+.35*sky)*pulse(d-tide,.16)+.26*arc*pulse(d-rim-.043,.055);
       const clear=smooth(.61,.99,d);
       const ch=(n,base)=>min(255,max(0,mix(n,base,clear)))|0;
       const r=ch(241-111*silver+54*light-27*blue-4*lilac-28*edge,245);
       const g=ch(244-103*silver+49*light-13*blue-22*lilac-25*edge,247);
       const b=ch(251-76*silver+38*light+5*blue+7*lilac-11*edge,254);
       pixels[(N+j)*N+i]=0xff000000|(b<<16)|(g<<8)|r;
     }
   }
 }
 // One smooth, low-frequency displacement field per lens. The silhouette,
 // and caustics move together. Text and example buttons stay still.
 const G=105,half=(G-1)/2,unit=40,step=G*4;
 const waves=[new Float32Array(G*step),new Float32Array(G*step)];
 let polish=0;
 const touch=slots.map(()=>({x:0,y:0,tx:0,ty:0}));
 slots.forEach((el,i)=>{
   const pointer=touch[i];
   el.addEventListener('pointermove',event=>{
     if(still||event.pointerType==='touch'||!rects[i])return;
     const r=el.getBoundingClientRect();
     pointer.tx=clamp((event.clientX-r.left)/r.width*2-1,-1,1);
     pointer.ty=clamp((event.clientY-r.top)/r.height*2-1,-1,1);
   },{passive:true});
   el.addEventListener('pointerleave',()=>{pointer.tx=pointer.ty=0});
 });
 function wave(i,t,delta,amplitude){
   const F=waves[i],pointer=touch[i];
   if(amplitude<=0){F.fill(0);return}
   const drift=1-Math.exp(-5.5*delta);
   pointer.x=mix(pointer.x,pointer.tx,drift);
   pointer.y=mix(pointer.y,pointer.ty,drift);
   // Long, travelling curves displace the mass. Finer changes are confined
   // to the reflections, leaving a smooth, uninterrupted silhouette.
   const T=t*.82+4.56*i,az=.22*T+1.8*i;
   const C=cos(az),S=sin(az);
   const tiltX=.10*pointer.x,tiltY=.10*pointer.y;
   for(let j=0,o=0;j<G;j++){
     const y=(j-half)/unit;
     for(let n=0;n<G;n++,o+=4){
       const x=(n-half)/unit;
       const u=C*x-S*y-tiltX,v=S*x+C*y-tiltY;
       const a=sin(2.13*u+1.39*v+.9*T);
       const b=cos(2.31*v-1.26*u-.76*T+.91);
       const c=sin(3.34*u-1.9*v+.56*T+.47*b);
       const d=cos(3.57*v+1.86*u-.86*T+.53*a);
       const lateral=.054*a+.018*c;
       const height=.052*b+.017*d;
       F[o]=amplitude*(C*lateral+S*height-tiltX*.57);
       F[o+1]=amplitude*(C*height-S*lateral-tiltY*.57);
       F[o+2]=amplitude*(.094*(b-a)+.051*(d-c));
       F[o+3]=amplitude*(.11*c+.09*d+.175*a);
     }
   }
 }
 // The two services release different amounts of silver, once per entry.
 // Angles are measured in the coordinates of each parent, before its stretch.
 const drops=[
   {parent:0,start:.04,duration:4.24,radius:.184,angle:-2.45,phone:-.709,turn:-.092,phase:.4},
   {parent:1,start:1.27,duration:4.88,radius:.161,angle:.864,phone:2.435,turn:.115,phase:2.7},
   {parent:1,start:3.49,duration:2.91,radius:.063,angle:.669,phone:2.245,turn:-.094,phase:4.1}
 ];
 let age=0;
 const beads=new Float32Array(4*drops.length),strain=new Float32Array(beads.length);
 // Find the moving edge along the release direction using the very same
 // displacement and shear that shape the main surface. This prevents an
 // inward swell or a pointer hover from cutting a forming drop off early.
 function rim(parent,ux,uy){
   const F=waves[parent],lane=parent*4;
   const a=bend[lane],b=bend[lane+1],shear=bend[lane+2];
   let low=.68,high=1.32;
   for(let pass=0;pass<12;pass++){
     const r=.5*(low+high),x=ux*r,y=uy*r;
     const u=clamp(half+unit*x,0,G-1.001),v=clamp(half+unit*y,0,G-1.001);
     const ix=u|0,iy=v|0,o=iy*step+4*ix,tx=u-ix,ty=v-iy;
     const fx=mix(mix(F[o],F[o+4],tx),mix(F[o+step],F[o+step+4],tx),ty);
     const fy=mix(mix(F[o+1],F[o+5],tx),mix(F[o+step+1],F[o+step+5],tx),ty);
     const xx=x+a*(x*x-y*y)+2*b*x*y+shear*y+fx;
     const yy=y+b*(x*x-y*y)-2*a*x*y+shear*x+fy;
     if(xx*xx+yy*yy>1)high=r;else low=r;
   }
   return (low+high)*.5;
 }
 function bead(index,t,p){
   const spec=drops[index],slot=spec.parent,base=slot*4,lane=index*4;
   const cx=boxes[base],cy=boxes[base+1],rx=1/boxes[base+2],ry=1/boxes[base+3];
   const unitSize=min(rects[slot][2],rects[slot][3]);
   const u=still?1:clamp((age-spec.start)/spec.duration)*smooth(.825,.92,p);
   const swell=smooth(0,.42,u),release=smooth(.53,.78,u);
   const drift=.47*t+spec.phase,small=index===2;
   const widthFactor=vertical?(small?.98:mix(.723,.88,smooth(320,374,width))):1;
   const radius=unitSize*spec.radius*widthFactor*(1+.016*sin(drift*1.32));
   const r=radius*(.49+.51*swell);
   if(u<=0){beads[lane]=cx;beads[lane+1]=cy;beads[lane+2]=beads[lane+3]=0;return}
   // A broad bulge first, then a long narrow waist. A brief, damped return
   // to a round form follows the pinch. Stretch preserves projected area.
   const pull=smooth(.19,.595,u)*(1-smooth(.62,.78,u));
   const recovery=smooth(.66,.77,u)*(1-smooth(.77,.96,u));
   const stretch=1+.225*pull-.067*recovery+.016*sin(drift*1.7)*release;
   const direction=vertical?spec.phone:spec.angle-(slot?.27:.11)*(1-smooth(395,575,height));
   const angle=direction+spec.turn*(smooth(.18,1,u)-.5)
      +(vertical?.027:.052)*sin(drift)*(small?1.18:1);
   const ux=cos(angle),uy=sin(angle);
   const dx=rx*ux,dy=ry*uy,length=sqrt(dx*dx+dy*dy);
   const ex=dx/length,ey=dy/length,delta=1/stretch-stretch;
   strain[lane]=stretch+delta*ex*ex;
   strain[lane+1]=delta*ex*ey;
   strain[lane+2]=stretch+delta*ey*ey;
   strain[lane+3]=smooth(.24,.69,u);
   const boundary=rim(slot,ux,uy)*length;
   const slip=smooth(.68,.97,u);
   const space=unitSize*(small?.265:.177)*(vertical?.68:1);
   const resting=radius+space+unitSize*.035*sin(drift*1.17+.4);
   const nearest=boundary+radius+space*.51,goal=length+resting;
   const softness=unitSize*.11;
   const floating=max(nearest,goal)+.25*softness*clamp(1-abs(nearest-goal)/softness)**2;
   // Move along the normal at an almost constant speed while the neck
   // thins, then lose speed as the bead reaches its own resting orbit.
   const gap=radius*(-1.20+1.63*smooth(0,.48,u)+1.32*smooth(.31,.79,u));
   const distance=mix(boundary+gap,floating,slip);
   const margin=radius+max(8,width*.016);
   const top=vertical?min(69,height*.101):min(80,height*.11);
   const bottom=vertical?min(57,height*.083):min(70,height*.10);
   beads[lane]=clamp(cx+ex*distance,margin,width-margin);
   beads[lane+1]=clamp(cy+ey*distance,top+radius,height-bottom-radius);
   beads[lane+2]=r;
   beads[lane+3]=radius*(.58+.94*swell-1.42*smooth(.46,.736,u));
 }
 const vertex=`#version 300 es
 void main(){
   gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
 }`;
 const fragment=`#version 300 es
 precision highp float;
 uniform highp sampler2D reflection,field;
 uniform vec4 centers[2],warp[2],beads[3],strain[3],args;
 uniform vec3 viewport;
 uniform float glass,bodyRadius;
 out vec4 col;
 // Each half of the floating point texture contains one flow field.
 float bulb(vec2 pos,vec4 box,vec4 w,float row,out vec4 ray){
   vec2 p=(pos-box.xy)*box.zw;
   ray=vec4(0.);
   if(dot(p,p)>3.24)return -1.;
   vec2 uv=(clamp(p,-1.3,1.3)*40.+52.5)/105.;
   vec4 flow=texture(field,vec2(uv.x,.5*(uv.y+row)));
   float x=p.x,y=p.y,a=w.x,b=w.y,s=w.z;
   vec2 d=vec2(x*x-y*y,2.*x*y);
   vec2 z=p+vec2(a*d.x+b*d.y,b*d.x-a*d.y)+s*p.yx+flow.xy;
   float k=2.*(a*x+b*y),l=2.*(b*x-a*y)+s;
   vec2 n=vec2((1.+k)*z.x+l*z.y,l*z.x+(1.-k)*z.y);
   float spin=w.w+flow.w;
   ray=vec4(n,flow.z,spin);
   return 1.-length(z);
 }
 vec3 light(vec2 n,float d,float row){
   float x=n.x/max(.000001,abs(n.x)+abs(n.y));
   float u=.5+(n.y<0.?-1.:1.)*(1.-x)*.25;
   float v=clamp(d,.001,.999);
   return textureLod(reflection,vec2(u,(row+v)*.5),0.).rgb;
 }
 void main(){
   vec2 pos=vec2(gl_FragCoord.x,viewport.z-gl_FragCoord.y)*viewport.xy;
   vec4 leftRay,rightRay;
   float a=bulb(pos,centers[0],warp[0],0.,leftRay);
   float b=bulb(pos,centers[1],warp[1],1.,rightRay);
   float k=args.x,u=clamp(.5+.5*(a-b)/k,0.,1.);
   vec4 m=mix(rightRay,leftRay,u);
   float f=mix(b,a,u)+k*u*(1.-u);
   float beadScale=1.;
   // Smooth union in screen space lets the neck narrow continuously. Keep
   // the same material and scale its reflections to the smaller liquid mass.
   for(int i=0;i<3;i++){
     vec4 bead=beads[i];
     if(bead.z<.01)continue;
     vec2 dp=pos-bead.xy;
     float reach=1.26*(bead.z+bead.w)+5.;
     if(dot(dp,dp)>reach*reach)continue;
     vec4 s=strain[i];
     vec2 local=mat2(s.x,s.y,s.y,s.z)*dp;
     float d=bead.z-length(local);
     float v=clamp(.5+.5*(d-f*bodyRadius)/bead.w,0.,1.);
     f=mix(f,d/bodyRadius,v)+bead.w/bodyRadius*v*(1.-v);
     float reflectivity=v*s.w;
     m=mix(m,vec4(local/bead.z,0.,.45*m.w),reflectivity);
     beadScale=mix(beadScale,.64*bodyRadius/bead.z,reflectivity*reflectivity);
   }
   float inside=1.-f-args.y;
   float edge=args.y>0.?min(f,inside):f;
   float coverage=clamp(.5+edge*args.z,0.,1.);
   if(coverage<=0.){col=vec4(0.);return;}
   vec2 n=m.xy;
   n+=vec2(-n.y,n.x)*(m.w+.115*n.x*n.y);
   float center=(1.-smoothstep(.04,.53,length(n)))*smoothstep(.04,.285,f);
   float q=mix(f,.78,.96*center);
   float depth=f*beadScale+m.z*min(.79,1.32*f)*(1.-smoothstep(.56,.93,f));
   if(beadScale>1.)depth+=.35*smoothstep(.35,.64,depth)*smoothstep(1.,3.,beadScale);
   // Keep tangential reflections continuous at the saddle of the two lobes.
   float neck=4.*u*(1.-u)*smoothstep(.08,.30,k);
   depth=mix(depth,.87,neck*smoothstep(.01,.32,f));
   n+=vec2(.14,-.23)*neck;
   vec3 rgb=light(n,depth,1.);
   if(glass<1.)rgb=mix(light(n,q,0.),rgb,glass);
   if(args.y>0.){
     float inner=inside/max(.09,1.4*args.y);
     rgb=mix(rgb,light(-n,inner,0.),1.-smoothstep(.09,.26,inner));
   }
   float alpha=coverage*args.w;
   col=vec4(rgb*alpha,alpha);
 }`;
 function webgl(map){
   const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,depth:false,stencil:false,antialias:false,powerPreference:'low-power'});
   if(!gl)return;
   const program=gl.createProgram();
   for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
     const shader=gl.createShader(type);
     gl.shaderSource(shader,code);gl.compileShader(shader);
     gl.attachShader(program,shader);gl.deleteShader(shader);
   }
   gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
   gl.useProgram(program);
   const loc=name=>gl.getUniformLocation(program,name);
   const centers=loc('centers[0]'),warp=loc('warp[0]'),args=loc('args'),viewport=loc('viewport');
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N*2,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(map.buffer));
   gl.uniform1i(loc('reflection'),0);
   gl.activeTexture(gl.TEXTURE1);
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA16F,G,G*2);
   gl.uniform1i(loc('field'),1);
   const glass=loc('glass'),sat=loc('beads[0]'),pull=loc('strain[0]'),bodyRadius=loc('bodyRadius');
   canvas.addEventListener('webglcontextlost',event=>{
     event.preventDefault();
     if(canvas===event.target){renderer=software(map);dirty=true}
   });
   return (w,h,boxes,bend,k,hole,scale,opacity)=>{
     const q=min(3,max(1,devicePixelRatio||1),sqrt(7500000/(w*h)));
     resize(w,h,q);
     const W=canvas.width,H=canvas.height;
     gl.viewport(0,0,W,H);
     gl.uniform1f(glass,polish);gl.uniform4fv(sat,beads);gl.uniform4fv(pull,strain);gl.uniform1f(bodyRadius,scale);
     for(let i=0;i<2;i++)gl.texSubImage2D(gl.TEXTURE_2D,0,0,G*i,G,G,gl.RGBA,gl.FLOAT,waves[i]);
     gl.uniform3f(viewport,w/W,h/H,H);
     gl.uniform4fv(centers,boxes);gl.uniform4fv(warp,bend);
     gl.uniform4f(args,k,hole,scale*q,opacity);
     gl.clear(gl.COLOR_BUFFER_BIT);
     gl.drawArrays(gl.TRIANGLES,0,3);
   };
 }
 function resize(w,h,q){
   const W=Math.round(w*q),H=Math.round(h*q);
   if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
 }
 // Same geometry and material for browsers without an available GL context.
 function software(map){
   const next=canvas.cloneNode(false);
   canvas.replaceWith(next);canvas=next;
   const ctx=canvas.getContext('2d');
   let image,pixels,rowA,rowB;
   const reach=new Float32Array(drops.length);
   const active=new Int32Array(drops.length);
   // Sample smooth reflections on a sparse grid. Store signed edge distance
   // in the high byte and reconstruct coverage separately at native resolution.
   const avg=(a,b)=>(a&b)+(((a^b)&0xfefefefe)>>>1);
   const cover=(c,factor,opacity)=>{
     const alpha=clamp(.5+((c>>>24)-128)*factor);
     return (c&0xffffff)|((alpha*opacity*255+.5)<<24);
   };
   const color=(x,y,d,base=0)=>{
     const a=x/(abs(x)+abs(y)+1e-7);
     const u=.5+(y<0?-1:1)*(1-a)*.25;
     return map[base+(min(N-1,max(0,d*N))|0)*N+((u*N|0)&(N-1))];
   };
   return (w,h,boxes,bend,k,hole,scale,opacity)=>{
     const q=min(2,max(1,devicePixelRatio||1),sqrt(2200000/(w*h)));
     resize(w,h,q);
     const W=canvas.width,H=canvas.height;
     if(!image||image.width!==W||image.height!==H){
       image=ctx.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);
       rowA=new Uint32Array(W+12);rowB=new Uint32Array(W+12);
     }
     const neck=smooth(.08,.30,k);
     const spacing=scale*q>=372?4:scale*q>=128?2:1;
     const radius2=(1.38+k)*(1.38+k);
     const gain=q*scale;
     let leftBody=min(boxes[0]-1.32/boxes[2],boxes[4]-1.32/boxes[6]);
     let topBody=min(boxes[1]-1.32/boxes[3],boxes[5]-1.32/boxes[7]);
     let rightBody=max(boxes[0]+1.32/boxes[2],boxes[4]+1.32/boxes[6]);
     let bottomBody=max(boxes[1]+1.32/boxes[3],boxes[5]+1.32/boxes[7]);
     for(let j=0;j<drops.length;j++){
       const at=j*4,x=beads[at],y=beads[at+1],r=beads[at+2];
       const pad=r*1.26+6;
       reach[j]=r>0?pad+1.26*beads[at+3]:0;
       if(!r)continue;
       leftBody=min(leftBody,x-pad);rightBody=max(rightBody,x+pad);
       topBody=min(topBody,y-pad);bottomBody=max(bottomBody,y+pad);
     }
     pixels.fill(0);
     // Tiny highlights need finer sampling than the large silver surfaces.
     // Resolve the immediate area of each bead again at full display density.
     function renderArea(l,t,r,b,stride){
       const left=max(0,floor(l*q)),top=max(0,floor(t*q));
       const right=min(W-((W-left)%stride),Math.ceil(r*q)),bottom=min(H,Math.ceil(b*q));
       const unitAlpha=24/stride,inv=1/unitAlpha,lim=-stride*2.5/gain;
       for(let j=top;j<bottom+stride;j+=stride){
         const last=rowA;rowA=rowB;rowB=last;
         const py=(j+.5)/q;
         // Several beads can share one scanline, especially on phones.
         let count=0,cut=lim-k;
         for(let n=0;n<drops.length;n++){
           const at=n*4;
           if(abs(py-beads[at+1])>=reach[n])continue;
           active[count++]=at;cut=min(cut,lim-k-beads[at+3]/scale);
         }
         for(let i=left;i<right+stride;i+=stride){
           rowB[i]=0;
           const px=(i+.5)/q;
           let f=-1,nx=0,ny=0,spin=0,flow=0,join=0;
           for(let lane=0;lane<8;lane+=4){
             const x=(px-boxes[lane])*boxes[lane+2],y=(py-boxes[lane+1])*boxes[lane+3];
             if(x*x+y*y>radius2)continue;
             const a=bend[lane],b=bend[lane+1],s=bend[lane+2],u=x*x-y*y,v=2*x*y;
             const F=waves[lane>>2];
             const gx=clamp(half+unit*x,0,G-1.001),gy=clamp(half+unit*y,0,G-1.001);
             const ix=gx|0,iy=gy|0,o=iy*step+4*ix,tx=gx-ix,ty=gy-iy;
             const bl=(1-tx)*(1-ty),br=tx*(1-ty),tl=(1-tx)*ty,tr=tx*ty;
             const dx=x+a*u+b*v+s*y+bl*F[o]+br*F[o+4]+tl*F[o+step]+tr*F[o+step+4];
             const dy=y+b*u-a*v+s*x+bl*F[o+1]+br*F[o+5]+tl*F[o+step+1]+tr*F[o+step+5];
             const d=1-sqrt(dx*dx+dy*dy);
             if(d<cut||f>d+k)continue;
             const h=2*(a*x+b*y),l=2*(b*x-a*y)+s;
             const amt=clamp(.5+.5*(d-f)/k);
             if(lane)join=4*amt*(1-amt)*neck;
             nx=mix(nx,dx*(1+h)+dy*l,amt);ny=mix(ny,dy*(1-h)+dx*l,amt);
             f=mix(f,d,amt)+k*amt*(1-amt);
             flow=mix(flow,bl*F[o+2]+br*F[o+6]+tl*F[o+step+2]+tr*F[o+step+6],amt);
             spin=mix(spin,bend[lane+3]+bl*F[o+3]+br*F[o+7]+tl*F[o+step+3]+tr*F[o+step+7],amt);
           }
           let beadScale=1;
           for(let n=0;n<count;n++){
             const at=active[n],dx=px-beads[at],dy=py-beads[at+1],range=reach[at>>2];
             if(dx*dx+dy*dy>range*range)continue;
             const radius=beads[at+2],blend=beads[at+3];
             const x=strain[at]*dx+strain[at+1]*dy,y=strain[at+1]*dx+strain[at+2]*dy;
             const d=radius-sqrt(x*x+y*y);
             const amt=clamp(.5+.5*(d-f*scale)/blend);
             f=mix(f,d/scale,amt)+blend/scale*amt*(1-amt);
             const reflectivity=amt*strain[at+3];
             nx=mix(nx,x/radius,reflectivity);
             ny=mix(ny,y/radius,reflectivity);
             flow*=1-reflectivity;spin*=1-.55*reflectivity;
             beadScale=mix(beadScale,.64*scale/radius,reflectivity*reflectivity);
           }
           const inside=1-f-hole,edge=hole>0?min(f,inside):f;
           if(edge<lim)continue;
           const alpha=min(255,128.5+edge*gain*unitAlpha);
           spin+=.115*nx*ny;
           const x=nx-ny*spin,y=ny+nx*spin;
           const mag=nx*nx+ny*ny;
           let rgb=0;
           if(polish>0){
             let liquid=f*beadScale+flow*min(.79,1.32*f)*(1-smooth(.56,.93,f));
             if(beadScale>1)liquid+=.35*smooth(.35,.64,liquid)*smooth(1,3,beadScale);
             if(join>0)liquid=mix(liquid,.87,join*smooth(.01,.32,f));
             rgb=color(x+.14*join,y-.23*join,liquid,N*N);
           }
           if(polish<1){
             const depth=mag<.29?mix(f,.78,.96*(1-smooth(.04,.53,sqrt(mag)))*smooth(.04,.285,f)):f;
             const metal=color(x,y,depth);
             rgb=(mix(metal&255,rgb&255,polish)|0)|(mix(metal>>8&255,rgb>>8&255,polish)<<8)|(mix(metal>>16&255,rgb>>16&255,polish)<<16);
           }
           if(hole>0){
             const d=inside/max(.09,hole*1.4);
             if(d<.26){
               const z=smooth(.09,.26,d),other=color(-x,-y,d);
               rgb=(mix(other&255,rgb&255,z)|0)|(mix(other>>8&255,rgb>>8&255,z)<<8)|(mix(other>>16&255,rgb>>16&255,z)<<16);
             }
           }
           rowB[i]=(rgb&0xffffff)|(alpha<<24);
         }
         if(j===top)continue;
         for(let i=left;i<right;i+=stride){
           const u0=rowA[i],u1=rowA[i+stride],v0=rowB[i],v1=rowB[i+stride];
           if(stride>1&&(u0|u1|v0|v1)===0)continue;
           if(stride===1){pixels[(j-1)*W+i]=cover(u0,inv,opacity);continue}
           // For groups lying completely inside the lens no coverage math
           // is necessary. Bitwise averaging interpolates all channels at once.
           const full=opacity===1&&((u0&u1&v0&v1)>>>24)===255;
           for(let r=0;r<stride;r++){
             const index=(j-stride+r)*W+i;
             let a=u0,b=u1;
             if(r){
               a=avg(u0,v0);b=avg(u1,v1);
               if(r===1&&stride===4){a=avg(u0,a);b=avg(u1,b)}
               if(r===3){a=avg(v0,a);b=avg(v1,b)}
             }
             const mid=avg(a,b);
             pixels[index]=full?a:cover(a,inv,opacity);
             pixels[index+stride/2]=full?mid:cover(mid,inv,opacity);
             if(stride===4){
               const one=avg(a,mid),three=avg(b,mid);
               pixels[index+1]=full?one:cover(one,inv,opacity);
               pixels[index+3]=full?three:cover(three,inv,opacity);
             }
           }
         }
       }
     }
     renderArea(leftBody,topBody,rightBody,bottomBody,spacing);
     if(spacing>1)for(let lane=0;lane<beads.length;lane+=4){
       if(beads[lane+2]<.01)continue;
       const x=beads[lane],y=beads[lane+1],radius=beads[lane+2]*1.26+6;
       renderArea(x-radius,y-radius,x+radius,y+radius,1);
     }
     ctx.putImageData(image,0,0);
   };
 }
 let renderer,previous=-1,phase=-1,visible=true,lastPath;
 // Prepare both reflection maps in small batches while the intro runs.
 const map=new Uint32Array(N*N*2);
 let column=0;
 function init(warm=false){
   if(renderer)return;
   const end=performance.now()+4;
   do{
     const next=min(N,column+12);
     studio(map,column,next);
     column=next;
   }while(column<N&&(!warm||performance.now()<end));
   if(column<N)requestAnimationFrame(()=>init(true));
   else renderer=webgl(map)||software(map);
 }
 requestAnimationFrame(()=>init(true));
 new IntersectionObserver(([state])=>{visible=state.isIntersecting;dirty=true}).observe(section);
 const boxes=new Float32Array(8),bend=new Float32Array(8);
 let rects=[],width=0,height=0,vertical=false,measure=true;
 const deck=$('.solution-deck');
 const observer=new ResizeObserver(()=>{measure=true;dirty=true});
 [section,deck,...slots].forEach(el=>observer.observe(el));
 const layout=()=>{
   const base=section.getBoundingClientRect();
   width=section.clientWidth;height=section.clientHeight;
   vertical=getComputedStyle(deck).flexDirection==='column';
   rects=slots.map((el,i)=>{
     const r=el.getBoundingClientRect();
     return [r.left-base.left+r.width/2,r.top-base.top+r.height/2,r.width/2,r.height/2];
   });
   measure=false;
 };
 entry.mercury=(time,dt)=>{
   const shot=entry.drops;
   if(lastPath!==root.dataset.path){lastPath=root.dataset.path;age=0;phase=-1;measure=true}
   if(!shot||section.hidden){age=0;return}
   if((!visible&&!measure&&!still)||entry.active||panel.open||document.getElementById('trellis-host')?.hasAttribute('data-open'))return;
   if(!still&&!measure&&shot.p===phase&&time-previous<.014)return;
   init();
   if(measure||!width)layout();
   if(!width||!height)return;
   const p=phase=shot.p;
   const delta=min(.1,max(dt,time-previous));previous=time;
   const t=still?0:time;
   // Do not spend the release animation while the scroll is paused mid-zoom.
   if(p<.825)age=0;
   else if(p>=.92)age=min(8,age+delta);
   const fill=smooth(.33,.588,p),split=smooth(.48,.904,p);

   const soft=smooth(.372,.83,p);
   polish=smooth(.411,.772,p);
   const initial=shot.r*1.46;
   const hole=max(0,.685*(1-fill)-.006);
   const k=.0001+.39*smooth(.0,.55,split)*(1-.88*smooth(.80,1,split));
   for(let i=0;i<2;i++){
     const r=rects[i],at=i*4,theta=t*.68+i*2.82;
     const y=still?0:min(7,r[3]*(vertical?.016:.032))*sin(theta);
     // The glass drifts independently. Service labels never move the hit area.
     const compact=vertical?1-smooth(314,367,width):0;
     const weight=1.009-.03*compact+.019*sin(theta*.81);
     const large=min(width,height)*.295;
     const joint=mix(initial,large,fill);
     const rx=mix(joint,r[2]*weight,split),ry=mix(joint,r[3]*(1.008-.026*compact+.021*cos(theta)),split);
     boxes[at]=mix(shot.x,r[0],split);
     boxes[at+1]=mix(shot.y,r[1]+y,split);
     boxes[at+2]=1/rx;boxes[at+3]=1/ry;
     const amplitude=soft*.885*(vertical?mix(.55,.79,smooth(315,366,width)):1);
     bend[at]=amplitude*.045*cos(theta*.78+.65);
     bend[at+1]=amplitude*.041*sin(theta*.9+.23);
     bend[at+2]=amplitude*.061*sin(theta*.75+1.4);
     bend[at+3]=.44*sin(.53*t+i*split*2.53)+.17*(entry.pointer||0);
     wave(i,t,delta,amplitude*smooth(.09,.83,split));
   }
   for(let j=0;j<drops.length;j++)bead(j,t,p);
   renderer(width,height,boxes,bend,k,hole,min(1/boxes[2],1/boxes[3]),shot.alpha);
 };
})();
