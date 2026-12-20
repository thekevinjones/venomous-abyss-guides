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

  function serpent({skin,gold,ivory,acid,teal}){
    const root=new T.Group(),heads=[];
    const mouth=mat(0x421a38),crest=mat(0x7552ac),black=mat(0x061b24);
    oval(root,skin,0,1,-2,5.5,6,4.9);
    for(let k=-2;k<=2;k++){
      const side=Math.abs(k),x=k*6.3,y=18-side*4,z=2.5+side*.7,sc=[1.18,.89,.77][side];
      spine(root,skin,[[k,2,-2],[x*.62,y*.7,-4.2],[x*.94,y-1,-2.4],[x,y,z]],2.35,1.44*sc);
      const head=new T.Group(),jaw=new T.Group();
      head.position.set(x,y,z);
      head.scale.setScalar(sc);
      root.add(head);
      heads.push({head,jaw,k});
      // Fan of swept quills and a flared mantle.
      for(let i=-3;i<=3;i++){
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
    }
    root.userData.anim=t=>{
      root.position.y=.34*Math.sin(t*1.1);
      root.rotation.z=.028*Math.sin(t*1.3);
      for(const {head,jaw,k} of heads){
        head.rotation.set(.1*Math.sin(t*1.7+k),k*.18+.08*Math.sin(t*1.45+k),.065*Math.cos(t+k));
        jaw.rotation.x=.34+.17*Math.sin(t*2.1+k*1.7);
      }
    };
    return root;
  }
  function tail({skin,gold,ivory}){
    const root=new T.Group();
    spine(root,skin,[[0,-3,0],[1,2,1.8],[.7,5,2.6],[-1,9,3.6],[-1,11,4]],2,.36);
    for(let i=0;i<4;i++) oval(root,gold,-1,9.5+i*.64,3.7+i*.13,.85-i*.11,.49,.85-i*.11);
    mesh(root,new T.ConeGeometry(.46,1.6,16),ivory,-1,12.2,4.23);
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

  function install({models,top,body,ledges,wall,room,markers,extent}){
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
    for(const g of Object.values(room.pieces)){
      replace(g.children.find(o=>o.material===body),darkStone);
    }
    const current=tiled(pool,18,18);
    replace(room.venom,new T.MeshBasicMaterial({map:current,color:0x789d73}));
    room.animate=t=>{
      if(active) current.offset.set(t*.005,t*.003);
      for(const o of liquids) o.rotation.y=active?t*.26:0;
    };

    // Keep each actor's single world track and let the engine fade both versions.
    const builders={
      serpent:()=>serpent(art),tail:()=>tail(art),egg:()=>egg(shell,false),bigegg:()=>egg(shell,true),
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
      active=on;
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
    Promise.all([load('platform.jpg'),load('venom.jpg')]).then(([platform,atlas])=>{
      // Share one UV map across all four pieces. Repaint the exact eight guide markers.
      const cv=document.createElement('canvas');
      cv.width=cv.height=top.map.image.width;
      const ctx=cv.getContext('2d'),w=cv.width,pad=w*(1-extent)/2;
      ctx.drawImage(platform,pad,pad,w*extent,w*extent);
      markers(ctx);
      const floor=new T.CanvasTexture(cv),old=top.map;
      floor.anisotropy=8;
      changes.push(on=>{top.map=on?floor:old;top.color.setHex(on?0xcad4d4:0xffffff);});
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
      for(const tex of [...repeats,current]){
        tex.image=tex===current?pool.image:stone.image;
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
