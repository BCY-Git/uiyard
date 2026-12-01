import * as THREE from 'three';

const width = 1280;
const height = 720;
const sheetWidth = 434;
const sheetHeight = sheetWidth * 808 / 640;
const plateHeight = 7;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = x => x * x * (3 - 2 * x);

function texture(canvas) {
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
function mediaCanvas(image) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 808;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e9e5cf';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  const fit = Math.min(canvas.width/image.naturalWidth, canvas.height/image.naturalHeight);
  const w = image.naturalWidth*fit, h = image.naturalHeight*fit;
  ctx.drawImage(image, (canvas.width-w)/2, (canvas.height-h)/2, w, h);
  return canvas;
}
function surface(image, kind) {
  const canvas = mediaCanvas(image);
  if (kind === 'print') return texture(canvas);
  const ctx = canvas.getContext('2d');
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = pixels.data;
  let seed = 21877;
  const grain = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.28 * data[i] + 0.57 * data[i + 1] + 0.15 * data[i + 2];
    const deposit = clamp((229 - lum) / 174, 0, 1);
    const x = (i / 4) % canvas.width, y = Math.floor(i / 4 / canvas.width);
    const tooth = (grain() - 0.5) * 8 + Math.sin(y * 2.9 + Math.sin(x * 0.011)) * 1.3;
    // Scattered fibres and a faint impression on the unprinted reverse.
    if (kind === 'paper') {
      const fiber = grain() > 0.992 ? 11 : 0;
      const base = [243, 232, 207];
      for (let k = 0; k < 3; k++) data[i + k] = base[k] + tooth - fiber - 16 * deposit;
    } else {
      const base = [147, 111, 79];
      const ink = [29 + data[i] * 0.16, 30 + data[i + 1] * 0.15, 26 + data[i + 2] * 0.13];
      const density = Math.min(1, deposit * 1.15);
      for (let k = 0; k < 3; k++) data[i + k] = base[k] * (1 - density) + ink[k] * density + tooth;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return texture(canvas);
}

export async function prepareScene(artUrl, backgroundUrl, {frameCount = 180} = {}) {
  if (!Number.isSafeInteger(frameCount) || frameCount < 1) {
    throw new RangeError('帧数必须是正整数');
  }
  const lastFrame = frameCount - 1;
  const load = async url => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  };
  const [art, background] = await Promise.all([load(artUrl), load(backgroundUrl)]);
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: false, preserveDrawingBuffer: true});
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  document.body.replaceChildren(renderer.domElement);
  const scene = new THREE.Scene();
  const bench = new THREE.Texture(background);
  bench.colorSpace = THREE.SRGBColorSpace;
  const aspect = background.naturalWidth / background.naturalHeight;
  // Treat a fraction of a pixel of aspect rounding as the intended 16:9 crop.
  if (Math.abs(background.naturalHeight - background.naturalWidth*height/width) > 1) {
    bench.repeat.set(Math.min(1, (width/height)/aspect), Math.min(1, aspect/(width/height)));
    bench.offset.set((1-bench.repeat.x)/2, (1-bench.repeat.y)/2);
  }
  bench.needsUpdate = true;
  scene.background = bench;
  const camera = new THREE.OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 1, 4000);
  camera.position.set(0, -290, 1500);
  camera.up.set(0, 1, 0);
  camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xfff7e6, 0xd4c3ad, 1.82));
  const key = new THREE.DirectionalLight(0xfff2de, 1.68);
  key.position.set(-580, 650, 930);
  key.castShadow = true;
  key.shadow.mapSize.set(1536, 1536);
  key.shadow.radius = 4;
  key.shadow.blurSamples = 6;
  Object.assign(key.shadow.camera, {left:-820, right:820, top:720, bottom:-720, near:20, far:2400});
  key.shadow.bias = -0.00015;
  key.shadow.normalBias = 0.35;
  scene.add(key);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2500, 1700), new THREE.ShadowMaterial({opacity:0.32}));
  ground.receiveShadow = true;
  scene.add(ground);

  const rig = new THREE.Group();
  rig.position.set(-452, 3, 0);
  rig.rotation.z = -0.042;
  scene.add(rig);
  function sheetBox(w, h, thickness, z, color) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, thickness),
      new THREE.MeshStandardMaterial({color, roughness:0.94}));
    mesh.position.set(sheetWidth / 2, 0, z + thickness / 2);
    mesh.castShadow = true; mesh.receiveShadow = true; rig.add(mesh);
    return mesh;
  }
  sheetBox(sheetWidth+18, sheetHeight+18, 4, 0.1, 0x765438);
  sheetBox(sheetWidth+14, sheetHeight+14, 2.8, 4.1, 0x6c4a39);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(sheetWidth, sheetHeight),
    new THREE.MeshStandardMaterial({map:surface(art,'plate'), roughness:0.84}));
  plate.position.set(sheetWidth / 2, 0, plateHeight + 0.06);
  plate.receiveShadow = true; rig.add(plate);

  const nx = 126, ny = 48;
  const mesh = new THREE.PlaneGeometry(1, 1, nx, ny);
  const position = mesh.attributes.position;
  const backOfPaper = new THREE.Mesh(mesh,new THREE.MeshStandardMaterial({
    map:surface(art,'paper'), side:THREE.FrontSide, roughness:0.95}));
  const inkOnPaper = new THREE.Mesh(mesh,new THREE.MeshStandardMaterial({
    map:surface(art,'print'), side:THREE.BackSide, roughness:0.95}));
  for (const face of [backOfPaper,inkOnPaper]) {
    face.castShadow = true; face.receiveShadow = true;
    face.frustumCulled = false; rig.add(face);
  }
  function draw(frame) {
    const t = lastFrame === 0 ? 0 : clamp(frame / lastFrame, 0, 1);
    const p = smooth(clamp((t-0.014)/0.955,0,1));
    const wave = Math.sin(Math.PI*p);
    for (let row = 0; row <= ny; row++) {
      const v = row/ny;
      // A diagonally advancing bend reaches the near corner before the far edge.
      const crease = -24 + (sheetWidth + 54)*p + (0.5-v)*(58*(1-p) + 143*wave);
      const radius = 0.7 + 44*Math.pow(wave,0.72) + 8*(1-p);
      const arc = Math.PI*radius;
      for (let column=0; column<=nx; column++) {
        const u = column/nx;
        const s = u*sheetWidth, d = crease-s;
        let x=s, z=plateHeight+0.8;
        if(d>0 && d<arc) {
          const theta = d/radius;
          x = crease - radius*Math.sin(theta);
          z += radius*(1-Math.cos(theta));
        } else if(d>=arc) {
          const tail = d-arc;
          x = crease+tail;
          z += 2*radius*Math.exp(-tail/(170+40*wave));
        }
        const lift = clamp(d/(arc+9),0,1);
        const settle = smooth(clamp((p-.70)/.30,0,1));
        z -= lift*settle*(plateHeight+0.2);
        x += wave * lift * (0.5-v) * 14;
        const y = sheetHeight*(0.5-v) + wave*lift*(u-0.5)*10;
        position.setXYZ(row*(nx+1)+column, x,y,z);
      }
    }
    position.needsUpdate = true;
    mesh.computeVertexNormals();
    renderer.render(scene,camera);
  }
  draw(0);
  return draw;
}
