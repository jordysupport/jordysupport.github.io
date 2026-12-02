// One photographic coastline covers the camera's surveyed arc. The ray projection
// gives the nearer left headland more travel than the mangroves on the far bank.
export function buildGulf(T, scene) {
  const uniforms = {
    cameraWorld: {value: new T.Matrix4()},
    projectionInverse: {value: new T.Matrix4()},
    elapsed: {value: 0},
    coast: {value: null},
    ready: {value: 0}
  };
  const material = new T.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: `
      uniform mat4 cameraWorld;
      uniform mat4 projectionInverse;
      varying vec3 viewRay;
      void main() {
        vec4 eye = projectionInverse * vec4(position.xy, 1., 1.);
        viewRay = mat3(cameraWorld) * eye.xyz;
        gl_Position = vec4(position.xy, 1., 1.);
      }`,
    fragmentShader: `
      uniform sampler2D coast;
      uniform float elapsed, ready;
      varying vec3 viewRay;

      const float horizon = .522;
      const float seaLevel = -3.56;
      vec2 projectPhoto(vec3 ray) {
        float x = .68 + atan(ray.x, -ray.z) / 2.44;
        float y = horizon + asin(clamp(ray.y, -1., 1.)) * .96;
        // Extend the near surface to downward-looking camera angles without
        // ever repeating the shoreline across the water.
        if (y < .12) y = .12 * exp((y - .12) / .12);
        if (y > .87) y = 1. - .13 * exp((.87 - y) / .13);
        return vec2(clamp(x,.001,.999),clamp(y,.001,.999));
      }

      float nearBank(float x) {
        return pow(clamp((.49-x)/.49,0.,1.),1.27);
      }

      vec3 waterSample(vec2 hit, vec2 anchor, float time) {
        // Reproject the photographic ripple field onto a level surface. The
        // moving water and low shore now have different optical flow on a turn.
        vec2 p = hit - anchor;
        vec3 incident = normalize(vec3(p.x, seaLevel - .76, p.y));
        vec2 uv = projectPhoto(incident);
        float d = max(length(p),.01);
        vec2 distort = vec2(
          sin(hit.y*3.29 + hit.x*.87 - time*1.28) + .51*sin(hit.x*6.2+hit.y*4.1+time*1.76),
          sin(hit.y*4.25 - hit.x*1.40 + time*1.14) + .42*sin(hit.y*7.87+hit.x*1.99-time*1.66));
        distort *= vec2(.00095,.00135) * (1.-smoothstep(16.,85.,d));
        // A projected water sample must lie below the photographed leaf line.
        uv.y = min(uv.y,horizon-.007-.085*nearBank(uv.x));
        return texture2D(coast,uv+distort).rgb;
      }

      void main() {
        vec3 ray = normalize(viewRay);
        vec2 uv = projectPhoto(ray);

        // A gently curved headland sits close at the left of the channel and
        // tapers into distant keys. High sky remains fixed at optical infinity.
        float leftBank = nearBank(uv.x);
        float radius = mix(410.,125.,leftBank);
        vec3 coastPoint = cameraPosition + radius * ray;
        vec3 fromReference = normalize(coastPoint - vec3(0.,.76,0.));
        float landHeight = .07 + .35*leftBank;
        float nearHorizon = 1.-smoothstep(landHeight,landHeight+.15,abs(uv.y-horizon));
        vec2 shoreUV = mix(uv,projectPhoto(fromReference),nearHorizon);
        vec3 color = texture2D(coast,shoreUV).rgb;

        if (ray.y < -.002) {
          float distanceToWater = (seaLevel - cameraPosition.y) / ray.y;
          vec2 hit = cameraPosition.xz + ray.xz * distanceToWater;
          // Two overlapping 8 m projection intervals maintain perspective detail
          // throughout the 60 m approach without a repeating photographic tile.
          float stride = 8.;
          float leg = floor(cameraPosition.z / stride);
          float fade = smoothstep(0.,1.,fract(cameraPosition.z/stride));
          vec2 anchor = vec2(cameraPosition.x*.87,leg*stride);
          vec3 a = waterSample(hit,anchor,elapsed);
          vec3 b = waterSample(hit,anchor+vec2(0.,stride),elapsed);
          vec3 water = mix(a,b,fade);

          // Keep the authentic near-shore reflections and the small distant
          // breakers; never cut a mesh silhouette across the photographed bank.
          float bankWaterline = horizon-.006-.08*nearBank(shoreUV.x);
          float openWater = smoothstep(.002,.045,bankWaterline-shoreUV.y);
          float blend = openWater * (1.-smoothstep(34.,125.,distanceToWater));
          color = mix(color,water,blend*.84);
        }
        vec3 idle = mix(vec3(.07,.16,.19),vec3(.31,.41,.43),smoothstep(-.13,.28,ray.y));
        gl_FragColor = vec4(mix(idle,color,ready),1.);
        #include <colorspace_fragment>
      }`
  });
  const backdrop = new T.Mesh(new T.PlaneGeometry(2,2),material);
  backdrop.name = 'Mangrove channel and open water';
  backdrop.renderOrder = -1000;
  backdrop.frustumCulled = false;
  backdrop.onBeforeRender = (renderer, activeScene, camera) => {
    uniforms.cameraWorld.value.copy(camera.matrixWorld);
    uniforms.projectionInverse.value.copy(camera.projectionMatrixInverse);
  };
  scene.add(backdrop);
  new T.TextureLoader().load('media/mangrove-passage.webp', texture => {
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    uniforms.coast.value = texture;
    uniforms.ready.value = 1;
  });
  return function update(progress,time) {
    uniforms.elapsed.value = time*.001;
  };
}
