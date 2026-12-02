import * as THREE from './vendor/three.module.min.js';
import { buildSpyglass } from './spyglass.js';
import { addForedeck } from './foredeck.js';
import { buildGulf } from './gulf-environment.js';

// The opening is staged in three movements: offshore profile, iris, then transit
// along the optical axis. The remaining knots hold each exhibit in its setting.
const shots = [
  [0,    [6.1, 1.65, 6.2], [0, 0, -1.3]],
  [.04,  [3.6, .95, 5.25], [0, 0, -.8]],
  [.078, [.55, .18, 4.4], [0, 0, -.45]],
  [.104, [0, .01, 3.25], [0, 0, -2.2]],
  [.137, [0, 0, .24], [0, 0, -3.4]],
  [.160, [0, 0, -3.4], [0, 0, -6.5]],
  [.182, [0, 0, -5.55], [-.30, .05, -10.2]],
  [.25,  [-1.35, 1.0, -5.98], [-3, .30, -14]],
  [.37,  [-4.2, 1.3, -13.1], [-1.4, .05, -22]],
  [.50,  [5.2, 1.45, -20.7], [3, -1.05, -29]],
  [.625, [3.35, 1.65, -29.2], [.2, -.25, -36.9]],
  [.75,  [-.1, 3.05, -36.5], [-3, -.30, -44]],
  [.875, [-2.2, 2.25, -44.3], [-.7, .10, -51.1]],
  [1,    [4.1, 1.55, -50.55], [2.45, .10, -60]]
];
const vector = coordinates => new THREE.Vector3(...coordinates);
function routeFor(column) {
  return new THREE.CatmullRomCurve3(shots.map(shot => vector(shot[column])), false, 'centripetal');
}
function splinePosition(progress) {
  const next = shots.findIndex(shot => shot[0] > progress);
  if (next === -1) return 1;
  const start = shots[next - 1][0];
  return (next - 1 + (progress - start) / (shots[next][0] - start)) / (shots.length - 1);
}

function illuminate(scene) {
  scene.add(new THREE.HemisphereLight(0xffeacc, 0x679599, 1.65));
  for (const [color, power, position, castsShadow] of [
    [0xffe2b7, 2.5, [-7, 6, -5], true],
    [0xcce9ec, 1.1, [3, 5, 7]],
    [0xe7a267, 1.2, [9, 1, -2]]
  ]) {
    const light = new THREE.DirectionalLight(color, power);
    light.position.copy(vector(position));
    if (castsShadow) {
      light.castShadow = true;
      light.shadow.mapSize.set(1536,1536);
      Object.assign(light.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:28});
      light.shadow.camera.updateProjectionMatrix();
      light.shadow.bias = -.00032;
      light.shadow.normalBias = .008;
      light.shadow.radius = 2;
    }
    scene.add(light);
  }
  // Reproject the panorama into a mirrored sky/water environment for the brass.
  // The bright low sun gives the rolled edges a directional highlight.
  new THREE.TextureLoader().load('media/mangrove-passage.webp', source => {
    const width = 512, height = 256;
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    const ctx = surface.getContext('2d', {willReadFrequently: true});
    ctx.drawImage(source.image, 0, 0, width, height);
    const image = ctx.getImageData(0, 0, width, height).data;
    const radiance = new Float32Array(width * height * 4);
    for (let y = 0; y < height; y++) {
      const h = y / (height - 1);
      const sy = Math.round((h < .5 ? h * .954 : .477 + (h - .5) * 1.046) * (height - 1));
      for (let x = 0; x < width; x++) {
        const sx = Math.round(Math.abs((x / width * 2) - 1) * (width - 1));
        const pixel = 4 * ((height - 1 - sy) * width + sx);
        const out = 4 * (y * width + x);
        const peak = image[pixel] > 244 && image[pixel + 1] > 208 ? 1.95 : 1;
        for (let c = 0; c < 3; c++) radiance[out + c] = Math.pow(image[pixel + c] / 255, 2.2) * peak;
        radiance[out + 3] = 1;
      }
    }
    const reflection = new THREE.DataTexture(radiance, width, height, THREE.RGBAFormat, THREE.FloatType);
    reflection.mapping = THREE.EquirectangularReflectionMapping;
    reflection.needsUpdate = true;
    scene.environment = reflection;
    source.dispose();
  });
}

// The rear element carries the image of the next room. The barrel itself
// occludes it at oblique angles, so the glimpse comes through the actual pupil.
function buildExitPupil(mount) {
  const uniforms = {
    studio: {value:new THREE.TextureLoader().load('media/shore-web.webp', image => {
      image.colorSpace = THREE.SRGBColorSpace;
      uniforms.loaded.value = 1;
    })},
    loaded: {value:0}, viewport: {value:new THREE.Vector2(1,1)},
    registration: {value:0}, crop: {value:.5}
  };
  const material = new THREE.ShaderMaterial({
    uniforms, toneMapped:false,
    vertexShader:`varying vec2 pupilUv;
      void main() {
        pupilUv=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform sampler2D studio;
      uniform vec2 viewport; uniform float registration, crop, loaded;
      varying vec2 pupilUv;
      void main() {
        vec2 source=vec2(1672.,941.);
        vec2 fit=source*max(viewport.x/source.x, viewport.y/source.y);
        vec2 anchor=vec2(crop>.8?.5:.83,crop>.8?.66:.52)*viewport;
        vec2 point=anchor+(gl_FragCoord.xy-anchor)/1.04;
        vec2 destination=(point+(fit-viewport)*vec2(crop,.5))/fit;
        vec2 optical=vec2(.69,.46)+(pupilUv-.5)*vec2(.42,.73);
        vec3 col=texture2D(studio,mix(optical,destination,registration)).rgb;
        float rim=smoothstep(.62,1.,length(pupilUv-.5)*2.);
        col*=1.-(1.-registration)*(.16+.42*rim);
        gl_FragColor=vec4(mix(vec3(.05,.12,.13),col,loaded),1.);
        #include <colorspace_fragment>
      }`
  });
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(.355,96), material);
  pupil.position.z = -5.34;
  mount.add(pupil);
  return (p, width, height, dpr) => {
    uniforms.viewport.value.set(width*dpr,height*dpr);
    uniforms.registration.value = THREE.MathUtils.smoothstep(p,.125,.145);
    uniforms.crop.value = width <= 700 && height > width ? .93 : .5;
  };
}

export function createTour(canvas, onLost) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false, powerPreference: 'high-performance'});
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x7197a0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  canvas.addEventListener('webglcontextlost', onLost);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xc3ad89, .008);
  illuminate(scene);
  const sea = buildGulf(THREE, scene);
  const instrument = new THREE.Group();
  scene.add(instrument);
  addForedeck(THREE, instrument);
  const iris = buildSpyglass(THREE, instrument);
  const pupil = buildExitPupil(instrument);
  instrument.traverse(part => {
    if (!part.isMesh) return;
    const opaque = !part.material.transparent;
    part.castShadow = opaque;
    part.receiveShadow = opaque;
  });
  const camera = new THREE.PerspectiveCamera(38, 1, .06, 750);
  const travel = routeFor(1), look = routeFor(2);
  const eye = new THREE.Vector3(), aim = new THREE.Vector3();
  const smooth = THREE.MathUtils.smoothstep;
  let lastWidth = 0, lastHeight = 0, begun, lastIris = -1;
  return (p, time, handPressure = 0) => {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    if (width !== lastWidth || height !== lastHeight) {
      renderer.setSize(width, height, false);
      lastWidth = width;
      lastHeight = height;
    }
    begun ??= time;
    const age = Math.max(0, (time - begun) / 1000);
    const mobile = width <= 700;
    const transit = smooth(p, .038, .102) * (1 - smooth(p, .163, .218));
    const t = splinePosition(p);
    travel.getPoint(t, eye);
    look.getPoint(t, aim);
    // Start with a little sea room and settle at the mounted eyepiece.
    const arrival = (1 - smooth(age, 0, 2.4)) * (1 - smooth(p, 0, .04));
    eye.x += .9 * arrival;
    eye.y -= .26 * arrival;
    eye.z += .95 * arrival;
    aim.y += .24 * arrival;
    camera.position.copy(eye);
    camera.lookAt(aim);
    // The glass stays centred as the camera winds along the internal focus thread.
    // The matching counter-turn levels the horizon before we enter the studio.
    const wind = smooth(p, .039, .154);
    const unwind = smooth(p, .154, .209);
    const roll = (wind - unwind) * 1.32;
    camera.rotateZ(roll + transit * handPressure * .14 + (1-transit) * .006 * Math.sin(time*.00052));
    const coastalView = smooth(p, .168, .225);
    const pierView = 1 - smooth(Math.abs(p-.25), 0, .155);
    camera.fov = mobile ? 54 + coastalView*5 : 38 + coastalView*(4+4*pierView);
    camera.aspect = width / height;
    camera.setViewOffset(width, height, mobile ? 0 : -width*.175*(1-transit), mobile ? height*.175*(1-transit) : 0, width, height);
    if (mobile) camera.translateZ((1-transit) * 3.65);
    camera.updateProjectionMatrix();
    // A single short mechanical sweep greets a stationary visitor. Scrolling
    // takes over the opening and can reverse it at the same place on the route.
    const reveal = smooth(p, .02, .112);
    const idleStroke = .30 - .29*smooth(age,.15,.82) + .74*smooth(age,.85,2.25) - .46*smooth(age,2.28,3.85);
    const opening = idleStroke + (1-idleStroke)*reveal;
    const focusTurn = Math.PI * 1.24 * smooth(p, .003, .173) + handPressure * .6;
    iris(opening, time, focusTurn);
    pupil(p,width,height,renderer.getPixelRatio());
    if (p < .18 && Math.abs(opening - lastIris) > .017) {
      renderer.shadowMap.needsUpdate = true;
      lastIris = opening;
    }
    sea(p, time);
    instrument.visible = p < .192;
    renderer.render(scene, camera);
  };
}
