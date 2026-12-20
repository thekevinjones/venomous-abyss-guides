/* Optional art for Ula'tek. Coordinates and clocks come from guide.js. */
window.Abyss=(()=>{
  'use strict';
  const T=THREE;
  const mat=(color,map=null,shininess=18)=>new T.MeshPhongMaterial({color,map,shininess});
  const ball=new T.SphereGeometry(1,24,16);
  function mesh(parent,geometry,material,x=0,y=0,z=0){
    const o=new T.Mesh(geometry,material);
    o.position.set(x,y,z);
    parent.add(o);
    return o;
  }
  function oval(parent,m,x,y,z,w,h,d){
    const o=mesh(parent,ball,m,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  function ring(parent,m,x,y,z,r,width){
    const band=mesh(parent,new T.TorusGeometry(r,width,10,40),m,x,y,z);
    band.rotation.x=Math.PI/2;
    return band;
  }
  // V runs along the spine so that the scale tips point down the neck.
  function spine(parent,m,points,start,end){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const geo=new T.TubeGeometry(path,40,1,20,false);
    const {position,uv}=geo.attributes,v=new T.Vector3();
    for(let i=0;i<=40;i++){
      const u=i/40,center=path.getPointAt(u);
      for(let j=0;j<=20;j++){
        const k=i*21+j;
        v.fromBufferAttribute(position,k).sub(center).multiplyScalar(start+(end-start)*u).add(center);
        position.setXYZ(k,v.x,v.y,v.z);
        uv.setXY(k,j/20,u*2);
      }
    }
    geo.computeVertexNormals();
    return mesh(parent,geo,m);
  }

  // The first tell is a wing drawing back, before a row of waves appears.
  function wing(root,side){
    const pivot=new T.Group();
    pivot.position.set(side*2,7,-3);
    pivot.scale.x=side;
    root.add(pivot);
    const ink=mat(0x17213e),edge=mat(0x344768);
    spine(pivot,ink,[[0,0,0],[6,3,-1],[12,6,-2],[19,4,-3],[25,-1,-4]],1.5,.08);
    for(let layer=0;layer<2;layer++){
      const points=[],faces=[];
      for(let i=0;i<17;i++){
        const u=i/16,x=1+18*u,y=5.5*Math.sin(u*2.35),z=-3*u+layer*.65;
        const length=(5+5*u)*(layer?.58:1);
        const base=points.length/3;
        for(let j=0;j<=6;j++){
          const f=j/6,w=(.04+Math.sin(Math.PI*f)**.6)*(1.3-.5*f);
          const dx=x+length*f*(.18+.72*u),dy=y-length*f*(1-.29*u);
          for(const k of [-1,0,1]) points.push(dx+k*w,dy+k*w*u*.7,z-2*f+.45*(1-k*k)-1.6*f*f);
          if(j) for(let k=0;k<2;k++){
            const a=base+(j-1)*3+k;
            faces.push(a,a+3,a+1,a+1,a+3,a+4);
          }
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
      geo.setIndex(faces); geo.computeVertexNormals();
      const m=layer?edge:ink.clone();
      m.side=T.DoubleSide;
      mesh(pivot,geo,m);
    }
    return (t,cues)=>{
      let pull=0;
      for(const [a,b,s] of cues) if(side===s) pull=Math.max(pull,env(t,a,b+.36,.68,.36));
      pivot.rotation.y=side*(.08+.65*pull);
      pivot.rotation.z=side*(.095*Math.sin(t*1.8)+.44*pull);
      pivot.rotation.x=.15+.12*Math.sin(t*1.8)-.35*pull;
    };
  }

  function serpent({skin,gold,ivory,acid,teal},room){
    const root=new T.Group(),heads=[];
    const wings=[wing(root,-1),wing(root,1)];
    const mouth=mat(0x421a38),crest=mat(0x7552ac),black=mat(0x061b24);
    const midnight=mat(0x26395c),belly=mat(0xc0ce48);
    oval(root,skin,0,2,-2,4.2,6,3.45);
    for(let i=0;i<6;i++) oval(root,belly,0,-1+i*1.32,1,2.5-i*.12,.92,.83);
    for(let k=-2;k<=2;k++){
      const side=Math.abs(k),x=k*4.5,y=[18,7,13][side],z=3.1+side*.6,sc=[1,.63,.72][side];
      spine(root,midnight,[[k,2,-2],[x*.52,8,-1],[x*.95,y+2,.4],[x,y,z]],1.61,1.18*sc);
      const head=new T.Group(),jaw=new T.Group();
      head.position.set(x,y,z);
      head.scale.setScalar(sc);
      root.add(head);
      heads.push({head,jaw,k});
      // Fan of swept quills and a flared mantle.
      for(let i=-3;i<=3 && !side;i++){
        const a=i*.39, length=(k===0?5.3:4.1)-Math.abs(i)*.23;
        const plume=oval(head,i%2?crest:gold,Math.sin(a)*length*.55,
          Math.cos(a)*length*.55,-1.35,.5,length*.52,.33);
        plume.rotation.z=-a;
        plume.rotation.x=-.25;
      }
      oval(head,gold,0,.2,-.98,3.38,3.05,.78);
      oval(head,skin,0,.18,-.76,3.23,2.9,.97);
      oval(head,skin,0,.56,.35,2.05,1.87,1.86);
      oval(head,mouth,0,-.24,1.68,1.54,1.32,.74);
      oval(head,acid,0,-.3,2.28,.85,.81,.38);
      oval(head,teal,0,1.02,2.75,1.7,.82,2.04).rotation.x=-.14;
      oval(head,skin,0,1.42,2.35,1.73,.82,2);
      jaw.position.set(0,-.77,1.13);
      head.add(jaw);
      oval(jaw,teal,0,0,1.57,1.41,.46,1.83);
      oval(jaw,mouth,0,.27,1.63,1.21,.27,1.58);
      for(const s of [-1,1]){
        oval(head,black,s*.72,1.43,4.35,.23,.14,.18);
        oval(head,black,s*1.49,1.41,1.91,.68,.51,.56);
        oval(head,acid,s*1.55,1.47,2.14,.5,.32,.45);
        oval(head,black,s*1.57,1.49,2.57,.07,.26,.06);
        oval(head,gold,s*1.48,1.9,1.95,1.16,.28,.59).rotation.z=s*.47;
        const fang=mesh(head,new T.ConeGeometry(.29,1.95,16),ivory,s*1.08,-.15,3.9);
        fang.rotation.x=Math.PI-.18;
        fang.rotation.z=s*.15;
        mesh(jaw,new T.ConeGeometry(.17,.84,12),ivory,s*.9,.55,2.62);
      }
      mesh(head,new T.OctahedronGeometry(.54),acid,0,2.33,1.38).scale.set(.74,1.36,.64);
      // The recorded pull has alternating red and green Winter Veil caps.
      const cap=mat(side===2?0x175642:0x952531);
      ring(head,ivory,0,2.14,.26,1.72,.32);
      spine(head,cap,[[0,2.12,.26],[.24,3.4,.16],[.69,4.12,.07],[1.32,3.89,0]],1.72,.08);
      oval(head,ivory,1.32,3.89,0,.35,.35,.35);
    }
    root.userData.anim=t=>{
      for(const flap of wings) flap(t,room.cues.wings);
      root.position.y=.34*Math.sin(t*1.1);
      root.rotation.z=.028*Math.sin(t*1.3);
      for(const {head,jaw,k} of heads){
        head.rotation.set(.1*Math.sin(t*1.7+k),k*.18+.08*Math.sin(t*1.45+k),.065*Math.cos(t+k));
        jaw.rotation.x=.34+.17*Math.sin(t*2.1+k*1.7);
      }
    };
    return root;
  }
  function tail({skin,acid}){
    const root=new T.Group();
    const obsidian=mat(0x182322),vein=new T.MeshBasicMaterial({color:0xb6dc38});
    spine(root,skin,[[0,-3,0],[1,2,1.8],[.7,5,2.6],[-1,9,3.6],[-1,11,4]],2,1.06);
    for(let i=0;i<6;i++){
      const y=6+i*1.04,x=.2-.33*i,z=2.95+.28*i;
      oval(root,vein,x,y-.13,z,1.51,.69,1.44);
      oval(root,obsidian,x,y,z,1.56,.69,1.48);
      for(const s of [-1,1]) oval(root,obsidian,x+s*1.21,y+.6,z,.54,1.51,.76).rotation.z=-s*.47;
    }
    mesh(root,new T.ConeGeometry(.53,1.94,16),acid,-1.5,12.2,4.23);
    root.userData.anim=t=>{root.rotation.z=.12*Math.sin(t*2.6);};
    return root;
  }
  function egg(shell,big){
    const root=new T.Group(),r=big?1.9:.95;
    const m=mat(big?0xffc854:0xb5f598,shell,38);
    m.emissive.setHex(big?0x975000:0x366625);
    const geo=new T.SphereGeometry(1,28,20),p=geo.attributes.position;
    for(let i=0;i<p.count;i++){
      const y=p.getY(i),taper=1-.17*y;
      p.setXYZ(i,p.getX(i)*taper,y*1.32,p.getZ(i)*taper);
    }
    geo.computeVertexNormals();
    const o=mesh(root,geo,m,0,r*1.26);
    o.scale.setScalar(r);
    root.userData.anim=(t,model,track)=>{
      o.material.emissiveIntensity=.58+.26*Math.sin(t*3+track.position.x);
      o.rotation.z=.045*Math.sin(t*2+track.position.z);
    };
    return root;
  }

  function brood(kind,{skin,ivory,acid,gold,teal}){
    const root=new T.Group(),large=kind==='doom',violet=kind==='shriek';
    const armor=large?teal:mat(violet?0xb28aff:0x9aba43);
    const eyes=violet?new T.MeshBasicMaterial({color:0xffc7ff}):acid;
    oval(root,armor,0,1.65,0,1.8,1.36,2.22);
    oval(root,skin,0,2.15,-.3,1.72,1.12,1.97);
    oval(root,armor,0,2.35,1.82,1.18,1.03,1.31);
    oval(root,teal,0,2,2.73,.93,.32,.64);
    spine(root,skin,[[0,1.6,-1.2],[0,1,-2.4],[.75,.6,-3.4],[1.7,.7,-3.8]],.86,.05);
    const feet=[];
    for(const s of [-1,1]){
      oval(root,eyes,s*.54,2.59,2.91,.25,.14,.15).rotation.z=s*.34;
      mesh(root,new T.ConeGeometry(.18,.8,12),ivory,s*.6,1.69,3).rotation.x=Math.PI;
      mesh(root,new T.ConeGeometry(.29,1.6,12),large?ivory:gold,s*.79,3.42,1.6).rotation.z=-s*.52;
      for(const z of [-1.15,1.15]){
        const leg=oval(root,armor,s*1.4,.9,z,.51,.94,.63);
        leg.rotation.z=s*.38;
        feet.push({leg,z,s});
      }
    }
    if(large) root.scale.setScalar(1.24);
    root.userData.anim=(t,model,track)=>{
      const phase=t*4+track.position.z;
      root.position.y=.09*Math.sin(phase);
      for(const {leg,s,z} of feet) leg.rotation.x=.33*s*Math.sign(z)*Math.sin(phase);
    };
    return root;
  }

  function warden({skin,gold,ivory}){
    const root=new T.Group(),violet=mat(0x9568cb);
    const core=new T.MeshBasicMaterial({color:0xecc4ff});
    ring(root,skin,0,.67,0,1.65,.73);
    oval(root,violet,0,3,0,1.1,2.45,.87);
    ring(root,gold,0,2.5,0,1.08,.13);
    oval(root,gold,0,5.6,-.52,2.02,1.77,.55);
    oval(root,skin,0,5.6,-.37,1.91,1.66,.61);
    oval(root,violet,0,5.62,.33,1.04,1.08,.96);
    for(const s of [-1,1]){
      oval(root,core,s*.46,5.88,1.18,.29,.11,.13).rotation.z=s*.36;
      mesh(root,new T.ConeGeometry(.12,.71,12),ivory,s*.43,5.02,1.16).rotation.x=Math.PI;
      oval(root,gold,s*1.07,4.36,.1,.68,.47,.72);
    }
    mesh(root,new T.CylinderGeometry(.12,.16,6,14),gold,1.85,3,.68);
    const gem=mesh(root,new T.OctahedronGeometry(.63),core,1.85,6.45,.68);
    root.userData.anim=(t,model,track)=>{
      root.position.y=.1*Math.sin(t*2+track.position.x);
      gem.rotation.y=t*1.8;
    };
    return root;
  }

  function install({models,top,body,ledges,wall,room,markers,extent,radius,angles,marks,colors}){
    const detailed=document.getElementById('detailed'),classic=document.getElementById('classic');
    const key='ulatek-art',changes=[];
    let preferred=true,active=false;
    try{ preferred=localStorage.getItem(key)!=='classic'; }catch{}
    const textures=Array.from({length:4},()=>new T.Texture());
    const [hide,pool,stone,shell]=textures;
    const art={skin:mat(0xf4ffff,hide,32),gold:mat(0xeab451,null,42),ivory:mat(0xffedbd),
      acid:new T.MeshBasicMaterial({color:0xdbff54}),teal:mat(0x227e72)};
    const extras=new T.Group();
    extras.visible=false;
    const liquids=[];
    // Decorate the existing ledges without moving their stairs or cauldrons.
    function replace(obj,next){
      const original=obj.material;
      changes.push(on=>{obj.material=on?next:original;});
    }
    function tiled(texture,x,y){
      const copy=texture.clone();
      copy.wrapS=copy.wrapT=T.MirroredRepeatWrapping;
      copy.repeat.set(x,y);
      return copy;
    }
    const repeats=[];
    function masonry(x,y,color){
      const map=tiled(stone,x,y);
      repeats.push(map);
      return mat(color,map,5);
    }
    const slab=masonry(3,6,0x9aabb6),back=masonry(8,1,0x94a19c),steps=masonry(1,1,0x99aebb);
    const runner=masonry(3,1,0x688bd3),pillar=masonry(2,2,0xc3c8c5);
    const broth=new T.MeshBasicMaterial({map:pool,color:0xdfff80});
    for(const o of ledges.children){
      const {type,parameters:p}=o.geometry,{x,z}=o.position;
      if(type==='BoxGeometry') replace(o,p.height<1?runner:p.width>30?slab:p.depth>60?back:steps);
      if(type==='CircleGeometry'){replace(o,broth);liquids.push(o);}
      if(type==='CylinderGeometry'){
        if(p.height>8){
          replace(o,pillar);
          for(const y of [1,10.5,11.6]) ring(extras,art.gold,x,y,z,1.67-y*.022,.17);
          mesh(extras,new T.OctahedronGeometry(1.2),art.acid,x,12.9,z).scale.y=1.6;
        }else{
          replace(o,art.teal);
          for(const y of [.4,2.55]) ring(extras,art.gold,x,y,z,2.22+.24*y,.2);
        }
      }
    }
    ledges.add(extras);
    const abyss=masonry(35,4,0x384e49);
    abyss.side=T.BackSide;
    replace(wall,abyss);
    const darkStone=masonry(.09,.12,0x879691);
    // Keep the raid plan's four directional platforms and shared world UVs.
    // Break off only the inner tips. The beacons ride the same sinking groups.
    const fragments=[];
    for(const [key,g] of Object.entries(room.pieces)){
      const base=g.children.find(o=>o.material===body),floor=g.children.find(o=>o.material===top);
      replace(base,darkStone);
      const a=angles[key],corner=radius/Math.cos(Math.PI/8);
      const rim=[pol(a-45,radius),pol(a-22.5,corner),pol(a+22.5,corner),pol(a+45,radius)];
      const points=[...rim, ...[45,36,30,19,8,0,-9,-20,-28,-39,-45].map((delta,i)=>pol(a+delta,i%2?12:10))];
      const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
      const face=new T.ShapeGeometry(shape),{position,uv}=face.attributes;
      for(let i=0;i<position.count;i++) uv.setXY(i,.5+position.getX(i)*extent/(2*radius),.5-position.getY(i)*extent/(2*radius));
      face.rotateX(Math.PI/2);
      const rock=new T.ExtrudeGeometry(shape,{depth:7,bevelEnabled:false});
      rock.rotateX(Math.PI/2);
      const intact=[floor.geometry,base.geometry];
      const edge=new T.LineLoop(new T.BufferGeometry().setFromPoints(points.map(([x,z])=>new T.Vector3(x,.11,z))),
        new T.LineBasicMaterial({color:0xe1ff45}));
      const lights=new T.Group();
      lights.visible=edge.visible=false;
      g.add(edge,lights);
      for(const [name,[x,z]] of Object.entries(marks)){
        if(Math.cos(Math.atan2(z,x)-a*Math.PI/180)<Math.SQRT1_2) continue;
        const m=new T.MeshBasicMaterial({color:colors[name],transparent:true,opacity:.2,
          blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
        mesh(lights,new T.CylinderGeometry(.45,1.42,5,16,1,true),m,x,2.6,z);
      }
      fragments.push(split=>{
        floor.geometry=split?face:intact[0];
        base.geometry=split?rock:intact[1];
        lights.visible=active;
        edge.visible=split;
      });
    }
    const venom=new T.ShaderMaterial({
      uniforms:{pool:{value:pool},clock:{value:0},split:{value:0}},
      vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;uniform sampler2D pool;uniform float clock,split;
        void main(){
          float r=length(p),a=atan(p.y,p.x+.0001),t=clock;
          vec2 drift=vec2(cos(a+1.57),sin(a+1.57))*sin(r*.12-t*.25);
          float f=texture2D(pool,p/61.+drift*.052+vec2(t*.003,t*.006)).g;
          float swirl=sin(a*5.+r*.46+t*1.65);
          float v=split*(1.-smoothstep(8.,48.,r));
          vec3 col=mix(vec3(.16,.26,.025),vec3(.66,.80,.045),f*.65+.12);
          col+=vec3(.27,.29,.035)*v*pow(max(0.,swirl),9.);
          col*=1.-v*(1.-smoothstep(0.,15.,r))*.94;
          gl_FragColor=vec4(col,1.);
        }`
    });
    replace(room.venom,venom);
    const dome=mesh(extras,new T.SphereGeometry(10,48,24,0,Math.PI*2,0,Math.PI/2),
      new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alpha:{value:0}},
        vertexShader:`varying float rim;void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          rim=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
          gl_Position=projectionMatrix*p;}`,
        fragmentShader:`varying float rim;uniform float alpha;void main(){
          gl_FragColor=vec4(.38,.83,1.,alpha*(.09+.73*pow(rim,2.5)));}`}));
    dome.name='Fester shelter';
    const impacts=room.cues.slams.map(([a,b,p])=>{
      const hinge=new T.Group();
      hinge.name='Soak tentacle';
      const angle=Math.atan2(p[0],p[1]),distance=Math.hypot(...p),span=40-distance;
      hinge.position.set(40*Math.sin(angle),-2,40*Math.cos(angle));
      hinge.rotation.order='YXZ';
      hinge.rotation.y=angle;
      const spirit=new T.MeshPhongMaterial({color:0x39cfc4,emissive:0x146c65,transparent:true,depthWrite:false});
      spine(hinge,spirit,[[0,0,0],[0,span*.35,1],[0,span*.72,0],[0,span,-1]],1.42,.16);
      for(let i=0;i<5;i++){
        oval(hinge,spirit,0,span*(.49+.095*i),1-i*.36,1.6-.18*i,2.3-.18*i,1.48-.14*i).rotation.x=.3;
      }
      extras.add(hinge);
      return t=>{
        hinge.visible=t>=a && t<b+.45;
        if(!hinge.visible) return;
        const strike=sm((t-b+.53)/.53);
        hinge.rotation.x=-.19-.07*Math.sin(4*t)-1.18*strike;
        spirit.opacity=.67*env(t,a,b+.45,.36,.45);
      };
    });
    room.animate=(t,split)=>{
      for(const change of fragments) change(active && split>.04);
      for(const o of liquids) o.rotation.y=active?t*.26:0;
      if(!active) return;
      venom.uniforms.clock.value=t;
      venom.uniforms.split.value=split;
      const shelter=room.cues.bubbles.find(([a,b])=>t>=a && t<b);
      dome.visible=!!shelter;
      if(shelter){
        const [a,b,id]=shelter,[x,z]=posOf(id,t);
        dome.position.set(x,.08,z);
        dome.material.uniforms.alpha.value=env(t,a,b,.3,.08);
      }
      for(const impact of impacts) impact(t);
    };

    // Keep each actor's single world track and let the engine fade both versions.
    const builders={
      serpent:()=>serpent(art,room),tail:()=>tail(art),egg:()=>egg(shell,false),bigegg:()=>egg(shell,true),
      warden:()=>warden(art),doom:()=>brood('doom',art),shriek:()=>brood('shriek',art),wretch:()=>brood('wretch',art)
    };
    for(const [name,build] of Object.entries(builders)){
      const original=models[name];
      models[name]=()=>{
        const root=new T.Group(),low=original(),high=build();
        root.add(low,high);
        high.visible=false;
        changes.push(on=>{low.visible=!on;high.visible=on;});
        root.userData.anim=(t,g)=>{
          if(active) high.userData.anim(t,high,g);
          else {
            // Legacy animation reads world X/Z and writes local Y, tilt or scale.
            low.position.set(g.position.x,0,g.position.z);
            low.userData.anim(t,low);
            low.position.set(0,low.position.y,0);
          }
        };
        return root;
      };
    }
    function select(on){
      room.detailed=active=on;
      for(const apply of changes) apply(on);
      extras.visible=on;
      detailed.setAttribute('aria-pressed',String(on));
      classic.setAttribute('aria-pressed',String(!on));
    }
    for(const button of [classic,detailed]) button.onclick=()=>{
      preferred=button===detailed;
      select(preferred);
      try{localStorage.setItem(key,preferred?'detailed':'classic');}catch{}
    };
    const loader=new T.ImageLoader();
    const load=url=>new Promise((resolve,reject)=>loader.load(url,resolve,undefined,reject));
    Promise.all([load('slate.jpg'),load('venom.jpg')]).then(([platform,atlas])=>{
      // Share one UV map across all four pieces. Repaint the exact eight guide markers.
      const cv=document.createElement('canvas');
      cv.width=cv.height=top.map.image.width;
      const ctx=cv.getContext('2d'),w=cv.width,span=w*extent*1.057,pad=(w-span)/2;
      ctx.drawImage(platform,pad,pad,span,span);
      markers(ctx);
      const floor=new T.CanvasTexture(cv),old=top.map;
      floor.anisotropy=8;
      changes.push(on=>{top.map=on?floor:old;top.color.setHex(on?0xe2ffff:0xffffff);});
      const half=atlas.width/2;
      textures.forEach((tex,i)=>{
        const tile=document.createElement('canvas');
        tile.width=tile.height=512;
        tile.getContext('2d').drawImage(atlas,i%2*half+3,Math.floor(i/2)*half+3,half-6,half-6,0,0,512,512);
        tex.image=tile;
        tex.wrapS=tex.wrapT=T.RepeatWrapping;
        tex.anisotropy=4;
        tex.needsUpdate=true;
      });
      pool.wrapS=pool.wrapT=T.MirroredRepeatWrapping;
      for(const tex of repeats){
        tex.image=stone.image;
        tex.anisotropy=4;
        tex.needsUpdate=true;
      }
      select(preferred);
      detailed.disabled=false;
    }).catch(error=>{
      select(false);
      detailed.title='Textures unavailable. Reload to retry.';
      console.warn('Ula’tek textures unavailable',error);
    });
  }
  return {install};
})();
