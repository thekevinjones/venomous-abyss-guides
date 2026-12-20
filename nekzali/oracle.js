/* Compact reader for the single-skin, packed GLB produced by tools/blender/oracle.py.
   Use the existing Three r128 runtime and narration clock, including backwards seeks. */
window.loadOracle=async function(){
  const T=THREE, response=await fetch('oracle.glb');
  if(!response.ok) throw Error('Oracle GLB '+response.status);
  const bytes=await response.arrayBuffer(), header=new DataView(bytes);
  if(header.getUint32(0,true)!==0x46546c67) throw Error('Invalid Oracle GLB');
  const size=header.getUint32(12,true),offset=28+size;
  const data=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,size)));
  function attribute(id){
    const a=data.accessors[id],v=data.bufferViews[a.bufferView];
    const type={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}[a.componentType];
    const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type];
    if(v.byteStride || !type || !width) throw Error('Unsupported Oracle attribute');
    return new T.BufferAttribute(new type(bytes,offset+(v.byteOffset||0)+(a.byteOffset||0),a.count*width),width);
  }
  const img=data.images[0],view=data.bufferViews[img.bufferView];
  const url=URL.createObjectURL(new Blob([new Uint8Array(bytes,offset+view.byteOffset,view.byteLength)],{type:img.mimeType}));
  let map;
  try{map=await new T.TextureLoader().loadAsync(url);}finally{URL.revokeObjectURL(url);}
  map.flipY=false;
  map.anisotropy=4;
  const root=new T.Group(),skin=data.skins[0];
  const nodes=data.nodes.map(n=>{
    const o=new T.Bone();
    o.name=n.name;
    if(n.rotation) o.quaternion.fromArray(n.rotation);
    if(n.translation) o.position.fromArray(n.translation);
    if(n.scale) o.scale.fromArray(n.scale);
    return o;
  });
  for(const i of skin.joints){
    for(const j of data.nodes[i].children||[]) nodes[i].add(nodes[j]);
  }
  const matrices=attribute(skin.inverseBindMatrices).array;
  const bones=skin.joints.map(i=>nodes[i]);
  for(const b of bones) if(!b.parent) root.add(b);
  const rig=new T.Skeleton(bones,bones.map((_,i)=>new T.Matrix4().fromArray(matrices,i*16)));
  const attrs={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'};
  for(const p of data.meshes[0].primitives){
    const geo=new T.BufferGeometry();
    for(const [key,name] of Object.entries(attrs)) geo.setAttribute(name,attribute(p.attributes[key]));
    geo.setIndex(attribute(p.indices));
    const m=data.materials[p.material],info=m.pbrMetallicRoughness;
    // The guide uses non-color-managed Phong materials.
    const rgb=a=>new T.Color().fromArray(a).convertLinearToSRGB();
    const mat=new T.MeshPhongMaterial({
      color:rgb(info.baseColorFactor||[1,1,1]),map:info.baseColorTexture?map:null,
      emissive:rgb(m.emissiveFactor||[0,0,0]),shininess:info.metallicFactor>.4?45:15,
      side:T.DoubleSide,transparent:true,skinning:true
    });
    const part=new T.SkinnedMesh(geo,mat);
    part.name=m.name;
    part.bind(rig,new T.Matrix4());
    part.frustumCulled=false;
    part.userData.op=1;
    root.add(part);
  }
  const clips={};
  for(const clip of data.animations){
    const tracks=clip.channels.map(({target,sampler})=>{
      const s=clip.samplers[sampler],time=attribute(s.input).array,val=attribute(s.output).array;
      const key={rotation:'quaternion',scale:'scale',translation:'position'}[target.path];
      const Track=key==='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;
      return new Track(nodes[target.node].name+'.'+key,time,val);
    });
    clips[clip.name]=new T.AnimationClip(clip.name,-1,tracks);
  }
  const mixer=new T.AnimationMixer(root),actions={};
  for(const name of ['Idle','Cast','Strike','Fall']){
    const action=actions[name]=mixer.clipAction(clips[name]);
    action.setLoop(T.LoopOnce,1);
    action.clampWhenFinished=true;
    action.play();
    action.paused=true;
  }
  root.pose=(t,cast,strike,fall)=>{
    const once=fall>=0?'Fall':strike>=0?'Strike':null;
    for(const [name,a] of Object.entries(actions)){
      const d=clips[name].duration;
      a.time=name==='Fall'?d*Math.max(0,fall):name==='Strike'?d*Math.max(0,strike):t%d;
      a.weight=once?Number(name===once):name==='Cast'?cast:name==='Idle'?1-cast:0;
    }
    mixer.update(0);
  };
  return root;
};
