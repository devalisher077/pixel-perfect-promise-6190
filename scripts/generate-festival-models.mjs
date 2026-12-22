import { mkdir, writeFile } from 'node:fs/promises';
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

// GLTFExporter uses FileReader to pack binary chunks. Node supplies Blob.
class BinaryReader {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend?.();
  }
}
globalThis.FileReader ??= BinaryReader;

const TAU = 2 * Math.PI;
const materials = new Map();
const vector = (values) => new THREE.Vector3(...values);

function add(parent, geometry, color, position = [0, 0, 0], metalness = 0) {
  const key = color + ':' + metalness;
  if (!materials.has(key)) {
    materials.set(key, new THREE.MeshStandardMaterial({ color, metalness, roughness: metalness ? 0.38 : 0.75 }));
  }
  const mesh = new THREE.Mesh(geometry, materials.get(key));
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function sphere(parent, color, center, radii = [1, 1, 1]) {
  const shape = add(parent, new THREE.SphereGeometry(1, 16, 10), color, center);
  shape.scale.set(...radii);
  return shape;
}

function box(parent, color, center, size) {
  return add(parent, new THREE.BoxGeometry(...size), color, center);
}

function cylinder(parent, color, center, top, bottom, height, segments = 40) {
  return add(parent, new THREE.CylinderGeometry(top, bottom, height, segments), color, center);
}

function ring(parent, color, center, majorRadius, thickness, horizontal = true) {
  const shape = add(parent, new THREE.TorusGeometry(majorRadius, thickness, 10, 48), color, center);
  if (horizontal) shape.rotation.x = Math.PI / 2;
  return shape;
}

function profile(parent, color, points, position = [0, 0, 0], metalness = 0) {
  return add(parent, new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 48), color, position, metalness);
}

function cord(parent, color, points, radius = 0.018, closed = false) {
  const curve = new THREE.CatmullRomCurve3(points.map(vector), closed, 'centripetal');
  return add(parent, new THREE.TubeGeometry(curve, Math.max(points.length * 4, 12), radius, 7, closed), color);
}

function rod(parent, color, from, to, radius) {
  const a = vector(from);
  const b = vector(to);
  const offset = b.clone().sub(a);
  const shape = cylinder(parent, color, a.clone().lerp(b, 0.5).toArray(), radius, radius, offset.length(), 12);
  shape.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), offset.normalize());
  return shape;
}

function radial(radius, y, angle) {
  return [Math.sin(angle) * radius, y, Math.cos(angle) * radius];
}

function loop(parent, color, center, petals, radius, petalRadius) {
  for (let index = 0; index < petals; index++) {
    const angle = index * TAU / petals;
    const shape = sphere(parent, color, [
      center[0] + Math.cos(angle) * radius,
      center[1] + Math.sin(angle) * radius,
      center[2],
    ], [petalRadius, petalRadius * 0.68, petalRadius * 0.55]);
    shape.rotation.z = angle;
  }
}

const cream = '#f0dfbf';
const gold = '#dda849';
const teal = '#235c5d';
const rust = '#943f37';

function yurt(model) {
  cylinder(model, '#b97849', [0, 0.045, 0], 1.52, 1.52, 0.09, 64);
  cylinder(model, cream, [0, 0.64, 0], 1.48, 1.49, 1.10, 64);
  profile(model, '#f6ead1', [[0,1.16],[1.48,1.16],[1.46,1.24],[1.12,1.55],[0.79,1.79],[0.48,1.96],[0.27,1.99],[0,1.99]]);
  ring(model, teal, [0, 1.96, 0], 0.28, 0.072);
  cylinder(model, '#583a33', [0, 2.025, 0], 0.23, 0.23, 0.012, 48);
  for (let index = 0; index < 4; index++) {
    const angle = index * Math.PI / 4;
    rod(model, '#b97849', radial(0.26,2.037,angle), radial(0.26,2.037,angle + Math.PI), 0.015);
  }

  for (const [height, width, color] of [[0.18,0.038,teal],[0.28,0.035,rust],[1.11,0.034,rust],[1.19,0.042,teal]]) {
    ring(model, color, [0, height, 0], 1.48, width);
  }

  for (let index = 0; index < 28; index++) {
    const angle = index * TAU / 28;
    cord(model, '#dac7a3', [[1.47,1.24],[1.12,1.55],[0.78,1.80],[0.48,1.96],[0.32,1.99]].map(([r,y]) => radial(r,y,angle)), 0.008);
    if (index === 0 || index === 1 || index === 27) continue;
    cord(model, rust, [[-.09,.28],[0,.38],[.09,.28],[0,.23]].map(([offset,y]) => radial(1.5,y,angle+offset)), .011, true);
    cord(model, teal, [[-.07,1.115],[0,1.045],[.07,1.115]].map(([offset,y]) => radial(1.5,y,angle+offset)), .009);
  }

  box(model, '#6d3c2f', [0,.58,1.46], [.77,1.03,.16]);
  box(model, '#b96745', [0,.59,1.55], [.61,.88,.06]);
  for (const x of [-.33,.33]) box(model, gold, [x,.62,1.595], [.035,1.00,.024]);
  for (const y of [.21,.69,1.10]) box(model, gold, [0,y,1.595], [.68,.036,.024]);
  box(model, '#6d3c2f', [0,.61,1.593], [.025,.92,.028]);
  for (const x of [-.15,.15]) {
    for (const y of [.42,.88]) {
      cord(model, teal, [[x-.10,y,1.600],[x,y+.12,1.600],[x+.10,y,1.600],[x,y-.12,1.600]], .018, true);
      loop(model, gold, [x,y,1.619], 5, .039, .025);
    }
  }
  sphere(model, gold, [.028,.58,1.624], [.023,.023,.024]);
  box(model, '#90543f', [0,.055,1.64], [.78,.11,.25]);
}

function diya(model) {
  profile(model, '#a64f31', [[0,.04],[.35,.04],[.54,.12],[.66,.30],[.68,.37],[.60,.38],[.55,.29],[.43,.21],[0,.20]]);
  cylinder(model, '#4c3327', [0,.207,0], .43,.43,.02);
  ring(model, gold, [0,.37,0], .632,.029);
  for (let index=0; index<18; index++) {
    const angle = index*TAU/18;
    sphere(model, '#e5a05b', radial(.607,.28,angle), [.028,.036,.028]);
  }
  rod(model, '#46352f', [0,.21,.22], [0,.41,.49], .042);
  const flame = sphere(model, '#f08532', [0,.60,.49], [.12,.24,.09]);
  flame.rotation.z = -.20;
  sphere(model, '#ffe58a', [0,.55,.53], [.065,.134,.055]);
}

function blossom(model, center, size, color, tilt) {
  const flower = new THREE.Group();
  model.add(flower);
  flower.position.set(...center);
  flower.rotation.set(.35,tilt,tilt);
  loop(flower,color,[0,0,0],5,size*.54,size*.63);
  sphere(flower, '#e7a753',[0,0,size*.24],[size*.28,size*.28,size*.18]);
  for (let index=0; index<5; index++) {
    const angle=index*TAU/5;
    sphere(flower,'#f9d3a1',[Math.cos(angle)*size*.22,Math.sin(angle)*size*.22,size*.39],[size*.08,size*.08,size*.08]);
  }
}

function sakura(model) {
  const bark = '#735144';
  cord(model,bark,[[-1.0,.05,.06],[-.72,.45,0],[-.36,.75,-.03],[0,1.12,0],[.43,1.36,.02],[.83,1.54,0],[1.12,1.63,.08]],.063);
  for (const branch of [
    [[-.58,.58,0],[-.82,1.07,.09],[-1.04,1.40,.11]],
    [[-.35,.76,-.03],[-.30,1.24,.07],[-.44,1.61,.02]],
    [[-.03,1.12,0],[.12,1.58,.05],[.02,1.91,0]],
    [[.25,1.26,.03],[.57,1.13,.16],[.94,1.11,.23]],
    [[.48,1.38,.03],[.68,1.75,0],[.96,1.88,.1]],
  ]) cord(model,bark,branch,.031);
  const tones = ['#f8a9ba','#fce0e7','#ef829d','#f8c3cc'];
  const blooms = [[-1.08,1.38,.20],[-.84,1.12,.12],[-.49,1.65,.10],[-.33,1.37,.15],[-.13,1.5,.03],[0,1.92,.11],[.20,1.68,.13],[.47,1.38,.12],[.67,1.74,.11],[.94,1.91,.15],[1.14,1.64,.2],[.89,1.41,.2],[.95,1.10,.26],[.59,1.14,.23]];
  blooms.forEach((location,index)=>blossom(model,location,index%3===0?.19:.15,tones[index%tones.length],Math.sin(index)*.5));
}

function tetCake(model) {
  box(model,'#567044',[0,.26,0],[1.48,.52,1.48]);
  box(model,'#6c8346',[0,.525,0],[1.47,.025,1.47]);
  for (const color of ['#25472e','#8da35c','#3e5a33']) {
    const offset = color==='#8da35c' ? .23 : color==='#3e5a33' ? -.22 : .02;
    cord(model,color,[[-.71,.543,-.68+offset],[-.23,.547,-.29+offset],[.25,.545,.20+offset],[.71,.543,Math.min(.73,.68+offset)]],.008);
  }
  for (const offset of [-.38,.38]) {
    for (const turn of [0,Math.PI/2]) {
      const tie = new THREE.Group();
      tie.rotation.y=turn;
      model.add(tie);
      cord(tie,'#cabb78',[[offset,.545,-.75],[offset,.545,0],[offset,.545,.75],[offset,.25,.76],[offset,.012,.75],[offset,.012,-.75],[offset,.25,-.76]],.018,true);
    }
  }
  cord(model,'#e2d49d',[[0,.57,0],[-.19,.59,-.10],[-.18,.6,.04],[0,.57,0],[.18,.60,.10],[.22,.61,-.04],[0,.57,0],[.12,.55,-.18]],.02);
}

function waterBowl(model) {
  profile(model,'#b8c7ca',[[0,0],[.40,0],[.45,.07],[.44,.12],[.63,.17],[.82,.31],[.94,.53],[.94,.58],[.87,.59],[.83,.37],[.69,.25],[.46,.17],[0,.17]],[0,0,0],.42);
  cylinder(model,'#699eb1',[0,.43,0],.84,.82,.023,52);
  ring(model,'#dde7e6',[0,.578,0],.906,.025);
  ring(model,'#8eaaad',[0,.495,0],.90,.013);
  for (let index=0;index<36;index++) {
    const angle=index*TAU/36;
    sphere(model,'#e0e9e7',radial(.888,.44,angle),[.016,.031,.016]);
  }
  for (let index=0;index<23;index++) {
    const angle=.1+index*.16;
    const r=.76+Math.sin(index*1.1)*.035;
    const bud=sphere(model,index%4===0?'#e5d9b1':'#fff7df',radial(r,.468+Math.sin(index)*.012,angle),[.057,.041,.046]);
    bud.rotation.y=angle;
  }
  for (let index=0;index<15;index++) {
    const angle=index*TAU/15;
    sphere(model,'#bf4a53',[.59+Math.sin(angle)*.097,.488,.50+Math.cos(angle)*.097],[.044,.024,.042]);
  }
}

function skull(model) {
  sphere(model,'#f8e9c9',[0,.95,0],[.78,.78,.52]);
  sphere(model,'#f8e9c9',[0,.55,.14],[.64,.49,.47]);
  const dark = '#402a42';
  for (const x of [-.30,.30]) {
    sphere(model,dark,[x,1.02,.48],[.186,.166,.048]);
    loop(model,'#ba4d6a',[x,1.02,.482],10,.197,.047);
    sphere(model,'#f1ac4a',[x,1.02,.528],[.046,.046,.016]);
    cord(model,'#37857d',[[x*.78,.73,.59],[x*1.36,.69,.56],[x*1.64,.77,.48]],.019);
  }
  sphere(model,dark,[-.046,.78,.54],[.050,.073,.020]).rotation.z=-.35;
  sphere(model,dark,[.046,.78,.54],[.050,.073,.020]).rotation.z=.35;
  cord(model,dark,[[-.32,.48,.55],[-.17,.44,.60],[0,.43,.611],[.17,.44,.60],[.32,.48,.55]],.022);
  for (let index=0;index<7;index++) {
    const x=.09*(index-3);
    rod(model,dark,[x,.405,.61-Math.abs(x)*.17],[x,.48,.61-Math.abs(x)*.17],.009);
  }
  loop(model,'#aa4e7d',[0,1.38,.43],6,.093,.065);
  sphere(model,'#ffc06b',[0,1.38,.47],[.052,.052,.024]);
  for (const x of [-.24,.24]) sphere(model,'#37857d',[x,1.42,.42],[.052,.027,.018]).rotation.z=x*3;
}

function songpyeon(model) {
  profile(model, '#416b66', [[0,.025],[.62,.025],[.7,.07],[.91,.115],[1.02,.195],[1.02,.22],[.973,.23],[.85,.175],[.68,.13],[0,.13]]);
  ring(model,'#cfab6a',[0,.223,0],.986,.014);
  const rice = ['#f7e7c2','#dd928e','#8bad66','#ca946c','#efc881','#ece1c4'];
  for (let index=0;index<9;index++) {
    const ringAngle=index*TAU/8;
    const radius=index===8?0:.62;
    const [x,y,z]=radial(radius,.18,ringAngle);
    const cake = new THREE.Group();
    model.add(cake);
    cake.position.set(x,y,z);
    cake.rotation.y=ringAngle+index*.22;
    const outline = new THREE.Shape();
    outline.moveTo(-.24,-.055);
    outline.bezierCurveTo(-.17,.23,.17,.23,.24,-.055);
    outline.quadraticCurveTo(0,.015,-.24,-.055);
    const geometry = new THREE.ExtrudeGeometry(outline,{depth:.085,steps:1,bevelEnabled:true,bevelSegments:4,bevelSize:.038,bevelThickness:.033,curveSegments:14});
    geometry.rotateX(-Math.PI/2);
    add(cake,geometry,rice[index%rice.length]);
  }
}

function wreath(model) {
  const colors=['#54734a','#748e49','#8a9556','#415d3f'];
  for (let index=0;index<4;index++) {
    const points=Array.from({length:64},(_,i)=>{
      const angle=i*TAU/64;
      return radial(.74+.055*Math.cos(9*angle+index*Math.PI/2),.11+.056*Math.sin(9*angle+index*Math.PI/2),angle);
    });
    cord(model,colors[index],points,.044,true);
  }
  for (let index=0;index<28;index++) {
    const angle=index*TAU/28;
    const leaf=sphere(model,colors[index%4],radial(.83+Math.sin(index)*.055,.11,angle),[.075,.023,.145]);
    leaf.rotation.y=angle+.5;
  }
  const petals=['#f6e5c5','#e5b34c','#be7199','#cad0e6','#f1cf78'];
  for (let index=0;index<17;index++) {
    const angle=index*TAU/17;
    const flower=new THREE.Group();
    model.add(flower);
    flower.position.set(...radial(.75+.06*Math.cos(index*1.7),.20,angle));
    flower.rotation.x=-Math.PI/2;
    loop(flower,petals[index%petals.length],[0,0,0],6,.064,.051);
    sphere(flower,'#d7a34d',[0,0,.028],[.037,.037,.022]);
  }
}

function spiceBowls(model) {
  const powders=['#dd315a','#e6af22','#5740a8','#31946e','#ee7040'];
  cylinder(model,'#845339',[0,.045,0],1.10,1.10,.09,52);
  ring(model,gold,[0,.093,0],1.04,.022);
  for (let index=0;index<powders.length;index++) {
    const position=radial(.60,.09,index*TAU/powders.length);
    profile(model,'#b57749',[[0,.015],[.19,.015],[.22,.05],[.31,.23],[.31,.26],[.28,.265],[.25,.23],[.18,.10],[0,.10]],position);
    profile(model,powders[index],[[0,.17],[.249,.17],[.263,.23],[.244,.252],[.183,.29],[.105,.32],[0,.331]],position);
    for (let dot=0;dot<11;dot++) {
      const angle=dot*2.4;
      const r=.057+.014*dot;
      sphere(model,powders[index],[position[0]+r*Math.cos(angle),.395-r*.15,position[2]+r*Math.sin(angle)],[.012,.010,.012]);
    }
  }
}

function paradeFloat(model) {
  const red='#9a3754';
  const sea='#338c88';
  box(model,sea,[0,.36,0],[1.98,.37,.98]);
  box(model,gold,[0,.53,0],[2.04,.10,1.03]);
  box(model,red,[0,.21,0],[1.90,.13,1.00]);
  for (const x of [-.74,.74]) for (const z of [-.47,.47]) {
    const wheel=cylinder(model,'#45343d',[x,.17,z],.16,.16,.105,20);
    wheel.rotation.x=Math.PI/2;
    sphere(model,gold,[x,.17,z*1.12],[.074,.074,.025]);
  }
  const curve = Array.from({length:9},(_,i)=>{
    const a=i*Math.PI/8;
    return [-.63+.48*Math.cos(a),.65+.76*Math.sin(a),0];
  });
  cord(model,gold,curve,.069);
  for (let index=0;index<7;index++) sphere(model,'#f5da91',curve[index+1],[.045,.045,.045]);
  cylinder(model,red,[.23,.61,0],.52,.57,.10,24);
  const notes=[[-.1,.99,.02],[.36,1.17,.09],[.63,.88,.09]];
  notes.forEach(([x,y,z],index)=>{
    const color=[red,sea,'#d89b43'][index];
    sphere(model,color,[x,y,z],[.13,.095,.065]);
    rod(model,color,[x+.09,y,z],[x+.09,y+.36,z],.025);
    cord(model,color,[[x+.09,y+.36,z],[x+.22,y+.33,z],[x+.28,y+.25,z]],.024);
  });
  for(const z of [-.52,.52]) for(let index=0;index<9;index++){
    const color=[red,sea,gold][index%3];
    sphere(model,color,[-.89+index*.22,.408,z],[.053,.048,.029]);
  }
}

function lantern(model) {
  profile(model,'#ad292e',[[0,.38],[.39,.38],[.62,.53],[.76,.78],[.79,1.03],[.74,1.28],[.61,1.52],[.39,1.68],[0,1.68]]);
  for(let index=0;index<24;index++){
    const angle=index*TAU/24;
    cord(model,'#df5e3f',[[.36,.40],[.61,.53],[.755,.78],[.797,1.03],[.75,1.28],[.617,1.52],[.38,1.66]].map(([r,y])=>radial(r,y,angle)),.012);
  }
  cylinder(model,gold,[0,1.70,0],.39,.39,.09);
  cylinder(model,gold,[0,.38,0],.39,.39,.09);
  ring(model,'#8e6336',[0,1.851,0],.126,.023,false);
  rod(model,gold,[0,.34,0],[0,.25,0],.027);
  sphere(model,'#e8a452',[0,.235,0],[.073,.075,.073]);
  for(let index=0;index<14;index++){
    const angle=index*TAU/14;
    rod(model,index%3===0?'#f4b54e':'#d98a2b',radial(.017,.19,angle),radial(.077,.026+(index%3)*.008,angle),.009);
  }
  loop(model,gold,[0,1.04,.779],6,.09,.046);
  sphere(model,'#ffdc7f',[0,1.04,.802],[.047,.047,.02]);
}

const recipes = {
  nauryz: [yurt, 5.4],
  diwali: [diya, .20],
  hanami: [sakura, .86],
  tet: [tetCake, .24],
  songkran: [waterBowl, .35],
  'day-of-the-dead': [skull, .20],
  chuseok: [songpyeon, .28],
  'ivan-kupala': [wreath, .36],
  holi: [spiceBowls, .45],
  'goa-carnival': [paradeFloat, 5.2],
  'lantern-festival': [lantern, .42],
};

function compact(model, id, width) {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  center.y = bounds.min.y;
  const size = bounds.getSize(new THREE.Vector3());
  const scale = width / Math.max(size.x, size.z);
  const geometryByMaterial = new Map();
  model.traverse((item) => {
    if (!item.isMesh) return;
    const geometry = item.geometry.index ? item.geometry.toNonIndexed() : item.geometry.clone();
    geometry.deleteAttribute('uv');
    geometry.applyMatrix4(item.matrixWorld);
    geometry.translate(-center.x, -center.y, -center.z);
    geometry.scale(scale, scale, scale);
    const pieces = geometryByMaterial.get(item.material) ?? [];
    pieces.push(geometry);
    geometryByMaterial.set(item.material, pieces);
  });
  const scene = new THREE.Scene();
  scene.name = id;
  for (const [material, pieces] of geometryByMaterial) {
    scene.add(new THREE.Mesh(mergeVertices(mergeGeometries(pieces)), material));
  }
  return scene;
}

const directory = new URL('../public/models/festivals/', import.meta.url);
await mkdir(directory, { recursive: true });
const exporter = new GLTFExporter();
for (const [id, [build, width]] of Object.entries(recipes)) {
  const shape = new THREE.Group();
  build(shape);
  const data = await exporter.parseAsync(compact(shape, id, width), { binary: true });
  await writeFile(new URL(id + '.glb', directory), Buffer.from(data));
  console.log(id + '.glb', Math.round(data.byteLength / 1024) + ' KB');
}
