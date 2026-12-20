/* Optional Nek'zali art layer. The original scene owns positions, telegraphs and timing. */
window.Temple=(()=>{
  'use strict';
  const T=THREE;
  const material=(color,map=null,shininess=14)=>new T.MeshPhongMaterial({color,map,shininess});
  function add(parent,geometry,mat,x=0,y=0,z=0){
    const obj=new T.Mesh(geometry,mat);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  const sphere=new T.SphereGeometry(1,24,16);
  function oval(parent,m,x,y,z,w,h,d){
    const o=add(parent,sphere,m,x,y,z);
    o.scale.set(w,h,d);
    return o;
  }
  function hoop(parent,m,y,r,width){
    const o=add(parent,new T.TorusGeometry(r,width,10,64),m,0,y);
    o.rotation.x=Math.PI/2;
    return o;
  }
  function glowMap(){
    const c=document.createElement('canvas');
    c.width=c.height=128;
    const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
    for(const [stop,a] of [[0,1],[.22,.6],[.55,.18],[1,0]]) g.addColorStop(stop,'rgba(255,255,255,'+a+')');
    ctx.fillStyle=g;
    ctx.fillRect(0,0,128,128);
    return new T.CanvasTexture(c);
  }
  function halo(parent,map,x,y,z,size,color){
    const light=new T.Sprite(new T.SpriteMaterial({map,color,blending:T.AdditiveBlending,depthWrite:false}));
    light.position.set(x,y,z);
    light.scale.setScalar(size);
    parent.add(light);
    return light;
  }

  // A continuous, tapered spiral from the tail tip to the waist.
  function coil(){
    const path=[];
    for(let i=0;i<=80;i++){
      const u=i/80,a=u*10.8-1.2,r=3.9-2.85*u;
      path.push(new T.Vector3(Math.sin(a)*r,.28+2.65*u,Math.cos(a)*r));
    }
    path.push(new T.Vector3(-.55,3.55,-.3),new T.Vector3(0,4.5,0));
    const curve=new T.CatmullRomCurve3(path), geo=new T.TubeGeometry(curve,128,1,20,false);
    const p=geo.attributes.position,v=new T.Vector3();
    for(let i=0;i<=128;i++){
      const u=i/128,center=curve.getPointAt(u);
      for(let j=0;j<=20;j++){
        const k=i*21+j;
        v.fromBufferAttribute(p,k).sub(center).multiplyScalar(.07+.95*Math.min(1,u*3)).add(center);
        p.setXYZ(k,v.x,v.y,v.z);
      }
    }
    geo.computeVertexNormals();
    return geo;
  }

  function caster({scales,gold,jade,glow}){
    const root=new T.Group(),body=new T.Group(),arms=[];
    const skin=material(0x46bba6),ivory=material(0xffedbf),plume=material(0xc13932);
    const soul=new T.MeshBasicMaterial({color:0xbafff5});
    root.add(body);
    add(root,coil(),scales);
    const shadow=add(root,new T.PlaneGeometry(10,10),new T.MeshBasicMaterial({
      map:glow,color:0x001516,transparent:true,opacity:.86,depthWrite:false
    }),0,.055,0);
    shadow.rotation.x=-Math.PI/2;
    oval(body,scales,0,5.23,0,1.32,1.96,.96);
    for(const y of [4.05,4.35,6.5]) hoop(body,gold,y,y===6.5?1.14:1.09,.13);
    // Flared cobra mantle, edged in chased gold with a fan of red quills.
    for(let i=-5;i<=5;i++){
      const a=i*.245;
      const x=Math.sin(a),y=Math.cos(a);
      oval(body,i%2?plume:gold,2.18*x,6.55+2.18*y,-1.12,.34,1.9-.11*Math.abs(i),.2).rotation.z=-a;
    }
    oval(body,gold,0,7.25,-.92,2.76,2.44,.58);
    oval(body,scales,0,7.25,-.8,2.59,2.32,.7);
    oval(body,skin,0,7.56,.26,1.13,1.17,1.04);
    oval(body,jade,0,7.25,1.01,.97,.42,.78);
    oval(body,skin,0,7.46,1.12,1,.36,.78);
    oval(body,gold,0,8.27,.36,1.25,.35,1.08);
    add(body,new T.OctahedronGeometry(.52),soul,0,8.43,1.43).scale.set(.65,1.3,.45);
    for(const s of [-1,1]){
      oval(body,soul,s*.57,7.93,1.18,.34,.13,.16).rotation.z=s*.32;
      oval(body,gold,s*.67,8.12,1.15,.68,.14,.18).rotation.z=s*.32;
      add(body,new T.ConeGeometry(.16,.87,12),ivory,s*.61,6.89,1.59).rotation.x=2.95;
      oval(body,gold,s*1.46,6.3,0,.98,.66,1);
      oval(body,scales,s*1.46,6.48,0,.92,.58,.94);
      add(body,new T.ConeGeometry(.32,1.33,10),ivory,s*2,7,.1).rotation.z=-s*.57;
      const arm=new T.Group();
      arm.position.set(s*1.65,6,0);
      body.add(arm);
      oval(arm,skin,0,-1.2,0,.43,1.6,.43);
      add(arm,new T.CylinderGeometry(.45,.58,1,16),gold,0,-2);
      hoop(arm,jade,-2,.52,.11);
      oval(arm,skin,0,-2.81,0,.53,.42,.48);
      oval(arm,soul,0,-3.48,0,.47,.47,.47);
      const light=halo(arm,glow,0,-3.48,0,3,0x39ffcc);
      arms.push({arm,light,s});
    }
    root.userData.anim=(t,g)=>{
      const cast=g.userData.cast||0;
      body.position.y=.105*Math.sin(t*1.8);
      body.rotation.y=.09*Math.sin(t*1.25);
      for(const {arm,light,s} of arms){
        arm.rotation.z=s*(1.66+.1*Math.sin(t*2)+.93*cast);
        arm.rotation.x=-.46;
        light.scale.setScalar(2.8+cast*2+.24*Math.sin(t*5));
      }
    };
    return root;
  }

  function install({scene,floor,rim,wr,idol,stone,stone2,room,models}){
    const detailed=document.getElementById('detailed'),classic=document.getElementById('classic');
    const key='nekzali-art';
    let preferred=true,active=false,ready=false;
    try{ preferred=localStorage.getItem(key)!=='classic'; }catch{}
    const textures=Array.from({length:5},()=>new T.Texture());
    const [disc,mask,rock,hide,water]=textures;
    const glow=glowMap(),gold=material(0xe8a749,null,42),jade=material(0x105059);
    const scales=material(0xffffff,hide,28);
    const extras=new T.Group();
    extras.visible=false;
    scene.add(extras);
    const original=models.boss;
    let oldBoss,newBoss;
    models.boss=()=>{
      const group=new T.Group();
      oldBoss=original();
      newBoss=caster({scales,gold,jade,glow});
      newBoss.visible=false;
      group.add(oldBoss,newBoss);
      // Keep the procedural caster until the complete textured rig is available.
      if(window.loadOracle) loadOracle().then(oracle=>{
        const fallback=newBoss;
        oracle.visible=active;
        group.remove(fallback);
        group.add(oracle);
        newBoss=oracle;
        room.pose=(t,cast,strike,fall)=>{
          if(active) oracle.pose(t,cast,strike,fall);
        };
      }).catch(error=>console.warn('Using procedural caster',error));
      group.userData.anim=(t,g)=>{
        const model=active?newBoss:oldBoss;
        if(model.pose) return;
        model.userData.cast=g.userData.cast;
        model.userData.anim(t,model);
      };
      return group;
    };

    const changes=[];
    function surface(m,map,tint){
      const prev=m.map,color=m.color.clone(),flat=m.flatShading;
      changes.push(on=>{
        m.map=on?map:prev;
        if(on) m.color.setHex(tint);
        else m.color.copy(color);
        if(flat!==undefined) m.flatShading=on?false:flat;
        m.needsUpdate=true;
      });
    }
    surface(floor.material,disc,0xc4cecf);
    surface(room.water.material,water,0xffffff);
    surface(stone,rock,0xb5cccf);
    surface(stone2,rock,0xadc3d0);
    const blocks=rock.clone(); blocks.wrapS=T.RepeatWrapping; blocks.repeat.x=54;
    surface(rim.material,blocks,0xabc4c9);
    for(const lid of room.coffins) surface(lid,mask,0xfff3db);
    for(const obj of idol.children){
      if(obj.material!==stone && obj.material.isMeshPhongMaterial) surface(obj.material,hide,0xcadad3);
    }
    // Keep the original lid materials so the guide can light each one independently.
    scene.traverse(obj=>{
      if(room.coffins.includes(obj.material)){
        const seal=obj.parent.children.find(c=>c.position.z>1.5);
        if(seal) changes.push(on=>seal.visible=!on);
      }
      if(obj.material===stone2 && obj.geometry.type==='CylinderGeometry'){
        const bands=new T.Group();
        bands.position.copy(obj.position);
        extras.add(bands);
        const h=obj.geometry.parameters.height;
        for(const f of [-.44,.34,.45]) hoop(bands,gold,h*f,obj.geometry.parameters.radiusTop+(.5-f)*.3,.16);
      }
    });
    hoop(extras,gold,.66,8.53,.36);
    hoop(extras,jade,.25,8.55,.53);
    hoop(extras,gold,.25,8.03,.1);
    const mist=halo(extras,glow,0,1,0,21,0x22ffbe);
    const motes=new T.BufferGeometry(),coords=new Float32Array(48*3);
    motes.setAttribute('position',new T.BufferAttribute(coords,3));
    const sparks=new T.Points(motes,new T.PointsMaterial({size:.62,color:0xbaffea,map:glow,
      transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
    sparks.frustumCulled=false;
    extras.add(sparks);
    room.animate=t=>{
      if(!active) return;
      mist.material.opacity=.25+.06*Math.sin(t*2);
      for(let i=0;i<48;i++){
        const h=(i*.618+t*.19)%1,a=i*2.4+t*.56,r=(2+i%6)*(1-h*.48);
        coords[3*i]=r*Math.cos(a); coords[3*i+1]=.22+5*h; coords[3*i+2]=r*Math.sin(a);
      }
      motes.attributes.position.needsUpdate=true;
    };
    const oldBackground=scene.background;
    function select(on){
      preferred=on;
      active=on&&ready;
      for(const change of changes) change(active);
      extras.visible=newBoss.visible=active;
      oldBoss.visible=wr.visible=!active;
      scene.background=active?new T.Color(0x07171e):oldBackground;
      detailed.setAttribute('aria-pressed',String(active));
      classic.setAttribute('aria-pressed',String(!active));
    }
    for(const button of [classic,detailed]) button.onclick=()=>{
      select(button===detailed);
      try{ localStorage.setItem(key,active?'detailed':'classic'); }catch{}
    };
    // Separate atlas tiles before mipmapping to prevent seams at long camera distances.
    const loader=new T.ImageLoader();
    Promise.all(['disc.jpg','atlas.jpg'].map(url=>new Promise((resolve,reject)=>loader.load(url,resolve,undefined,reject))))
      .then(([base,atlas])=>{
        disc.image=base;
        const w=atlas.width/2,h=atlas.height/2;
        [mask,rock,hide,water].forEach((tex,i)=>{
          const tile=document.createElement('canvas');
          tile.width=tile.height=512;
          tile.getContext('2d').drawImage(atlas,(i%2)*w+3,Math.floor(i/2)*h+3,w-6,h-6,0,0,512,512);
          tex.image=tile;
        });
        blocks.image=rock.image; blocks.needsUpdate=true;
        hide.wrapS=hide.wrapT=T.RepeatWrapping;
        hide.repeat.set(4,1);
        for(const tex of textures){ tex.anisotropy=8; tex.needsUpdate=true; }
        ready=true;
        detailed.disabled=false;
        select(preferred);
      }).catch(err=>{
        detailed.title='Textures unavailable. Reload to retry.';
        console.warn('Temple textures unavailable',err);
      });
  }
  return {install};
})();
