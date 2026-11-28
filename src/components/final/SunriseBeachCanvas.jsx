import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/* ================================================================
   GLSL SKY DOME SHADER
   Natural sunrise gradient, soft Mie sun halo, and wispy clouds.
================================================================ */
const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vWorldDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float h = clamp(dir.y, 0.0, 1.0);

    // Natural sunrise sky palette (ivory -> peach -> soft rose-blue zenith)
    vec3 horizonCol = vec3(0.99, 0.86, 0.77);
    vec3 midCol     = vec3(0.96, 0.78, 0.75);
    vec3 zenithCol  = vec3(0.55, 0.63, 0.76);

    vec3 sky = mix(horizonCol, midCol, smoothstep(0.0, 0.22, h));
    sky = mix(sky, zenithCol, smoothstep(0.18, 0.75, h));

    // Sun glow & disc
    float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
    sky += vec3(1.0, 0.82, 0.58) * pow(sunAmt, 6.0) * 0.38;
    sky += vec3(1.0, 0.92, 0.75) * pow(sunAmt, 42.0) * 0.55;
    sky += vec3(1.0, 0.98, 0.92) * smoothstep(0.9985, 0.9996, sunAmt) * 1.1;

    // Wispy high-altitude sunrise clouds
    if (dir.y > 0.015) {
      vec2 cloudUV = dir.xz / (dir.y + 0.14) * 1.15;
      cloudUV.x += uTime * 0.008;
      cloudUV.y += uTime * 0.004;
      float c = fbm(cloudUV);
      float cloudMask = smoothstep(0.46, 0.78, c) * smoothstep(0.015, 0.18, dir.y) * 0.45;
      vec3 cloudBase = mix(vec3(0.97, 0.85, 0.83), vec3(1.0, 0.91, 0.78), pow(sunAmt, 3.0));
      sky = mix(sky, cloudBase, cloudMask);
    }

    gl_FragColor = vec4(sky, 1.0);
  }
`

/* ================================================================
   GLSL OCEAN & SHORELINE SHADER
   Gerstner-style rolling waves, Fresnel reflections, golden sun
   glitter, wet sand, and lacy shoreline foam.
================================================================ */
const OCEAN_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying float vWaveHeight;

  float wave(vec2 pos, vec2 dir, float freq, float speed, float amp) {
    return sin(dot(pos, dir) * freq + uTime * speed) * amp;
  }

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec2 p = worldPos.xz;

    // Attenuate wave amplitude smoothly as water reaches the shore (z > -8)
    float shoreAtten = smoothstep(14.0, -14.0, p.y);

    float h = 0.0;
    h += wave(p, normalize(vec2(0.08, 1.0)),  0.22, -1.35, 0.34);
    h += wave(p, normalize(vec2(-0.18, 1.0)), 0.36, -1.75, 0.18);
    h += wave(p, normalize(vec2(0.28, 0.95)), 0.58, -2.10, 0.09);
    h += wave(p, normalize(vec2(-0.35, 0.9)), 0.95, -2.60, 0.04);

    h *= shoreAtten;
    worldPos.y += h;

    vWorldPos = worldPos.xyz;
    vWaveHeight = h;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`

const OCEAN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uSunDir;
  varying vec3 vWorldPos;
  varying float vWaveHeight;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  // Analytic surface height for crisp normal perturbation
  float surfaceHeight(vec2 p) {
    float shoreAtten = smoothstep(14.0, -14.0, p.y);
    float h = 0.0;
    h += sin(dot(p, normalize(vec2(0.08, 1.0)))  * 0.22 - uTime * 1.35) * 0.34;
    h += sin(dot(p, normalize(vec2(-0.18, 1.0))) * 0.36 - uTime * 1.75) * 0.18;
    h += sin(dot(p, normalize(vec2(0.28, 0.95))) * 0.58 - uTime * 2.10) * 0.09;
    h *= shoreAtten;

    // Fine animated surface ripples
    vec2 rUV1 = p * 0.85 + vec2(uTime * 0.12, -uTime * 0.38);
    vec2 rUV2 = p * 1.90 + vec2(-uTime * 0.18, -uTime * 0.55);
    h += (noise(rUV1) - 0.5) * 0.11 * (0.35 + 0.65 * shoreAtten);
    h += (noise(rUV2) - 0.5) * 0.05 * (0.35 + 0.65 * shoreAtten);
    return h;
  }

  vec3 sampleSkyReflection(vec3 dir) {
    float h = clamp(dir.y, 0.0, 1.0);
    vec3 horizonCol = vec3(0.99, 0.86, 0.77);
    vec3 midCol     = vec3(0.96, 0.78, 0.75);
    vec3 zenithCol  = vec3(0.55, 0.63, 0.76);
    vec3 sky = mix(horizonCol, midCol, smoothstep(0.0, 0.22, h));
    sky = mix(sky, zenithCol, smoothstep(0.18, 0.75, h));
    float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
    sky += vec3(1.0, 0.82, 0.58) * pow(sunAmt, 6.0) * 0.38;
    return sky;
  }

  void main() {
    vec2 p = vWorldPos.xz;
    vec3 sunDir = normalize(uSunDir);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Finite-difference surface normal
    float eps = 0.12;
    float hC = surfaceHeight(p);
    float hX = surfaceHeight(p + vec2(eps, 0.0));
    float hZ = surfaceHeight(p + vec2(0.0, eps));
    vec3 N = normalize(vec3(hC - hX, eps, hC - hZ));

    // Fresnel (Schlick)
    float cosTheta = max(dot(N, viewDir), 0.0);
    float fresnel = 0.03 + 0.97 * pow(1.0 - cosTheta, 5.0);

    // Ocean depth color
    vec3 deepColor    = vec3(0.10, 0.24, 0.31);
    vec3 shallowColor = vec3(0.24, 0.40, 0.44);
    float shallowMix  = smoothstep(-24.0, 4.0, p.y);
    vec3 waterBase    = mix(deepColor, shallowColor, shallowMix);

    // Sky reflection + golden sun shimmer path
    vec3 reflDir = reflect(-viewDir, N);
    reflDir.y = abs(reflDir.y);
    vec3 skyRefl = sampleSkyReflection(reflDir);

    float specCore = pow(max(dot(reflDir, sunDir), 0.0), 210.0);
    float specGlow = pow(max(dot(reflDir, sunDir), 0.0), 26.0);
    vec3 sunSpec   = vec3(1.0, 0.94, 0.76) * specCore * 1.55
                   + vec3(1.0, 0.82, 0.58) * specGlow * 0.42;

    vec3 waterColor = mix(waterBase, skyRefl, clamp(fresnel * 0.88, 0.0, 0.95)) + sunSpec;

    // ── Natural Wet Sand & Rolling Shoreline Swash ──
    float swashWave = sin(uTime * 0.85 + p.x * 0.06) * 1.7
                    + sin(uTime * 1.25 - p.x * 0.11) * 0.85;
    float shoreNoise = (fbm(vec2(p.x * 0.14, uTime * 0.18)) - 0.5) * 2.2;
    float shoreLine = 3.2 + swashWave + shoreNoise;

    // Distance from shoreLine (positive = dry/wet sand, negative = ocean)
    float sandMask = smoothstep(shoreLine - 0.65, shoreLine + 0.55, p.y);

    // Wet sand reflects sunrise sky & fades to warmer sand closer to camera
    float wetness = smoothstep(shoreLine + 6.5, shoreLine - 0.5, p.y);
    vec3 drySand  = vec3(0.74, 0.63, 0.56);
    vec3 wetSand  = vec3(0.45, 0.37, 0.34);
    vec3 sandCol  = mix(drySand, wetSand, wetness);

    // Subtle specular reflection on wet sand
    vec3 sandN = normalize(vec3((noise(p * 1.5) - 0.5) * 0.04, 1.0, (noise(p * 1.5 + 7.1) - 0.5) * 0.04));
    vec3 sandRefl = reflect(-viewDir, sandN);
    float sandSun = pow(max(dot(sandRefl, sunDir), 0.0), 32.0);
    sandCol += mix(sampleSkyReflection(sandRefl), vec3(1.0, 0.86, 0.64), 0.4) * wetness * 0.28;
    sandCol += vec3(1.0, 0.88, 0.68) * sandSun * wetness * 0.32;

    // Lacy white seafoam along the shoreline & wave crests
    float foamTex = fbm(p * 1.65 + vec2(0.0, -uTime * 0.45));
    float shoreFoam = smoothstep(1.35, 0.0, abs(p.y - shoreLine)) * smoothstep(0.32, 0.72, foamTex);
    float crestFoam = smoothstep(0.24, 0.44, vWaveHeight) * smoothstep(0.42, 0.75, foamTex) * 0.45;
    float totalFoam = clamp(shoreFoam * 0.9 + crestFoam, 0.0, 1.0);

    vec3 finalCol = mix(waterColor, sandCol, sandMask);
    finalCol = mix(finalCol, vec3(0.99, 0.96, 0.94), totalFoam * 0.82);

    // Seamless atmospheric horizon haze
    float dist = length(vWorldPos.xz - cameraPosition.xz);
    float fogFactor = smoothstep(45.0, 195.0, dist);
    vec3 fogColor = vec3(0.99, 0.86, 0.78);
    finalCol = mix(finalCol, fogColor, fogFactor);

    gl_FragColor = vec4(finalCol, 1.0);
  }
`

/* ================================================================
   SUNRISE BEACH CANVAS
   WebGL Three.js ocean & sky with graceful CSS fallback.
================================================================ */
export default function SunriseBeachCanvas({ reducedMotion }) {
  const containerRef = useRef(null)
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return undefined

    let renderer
    let scene
    let camera
    let skyGeo
    let skyMat
    let oceanGeo
    let oceanMat
    let rafId = null

    try {
      const isMobile = window.innerWidth < 768
      const width = container.clientWidth || window.innerWidth
      const height = container.clientHeight || window.innerHeight

      renderer = new THREE.WebGLRenderer({
        antialias: !isMobile,
        powerPreference: isMobile ? 'low-power' : 'high-performance',
        alpha: false,
      })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2))
      renderer.setSize(width, height)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      container.appendChild(renderer.domElement)

      scene = new THREE.Scene()
      camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 2000)
      camera.position.set(0, 4.1, 18.0)
      camera.lookAt(0, 1.6, -60)

      const sunDir = new THREE.Vector3(0.0, 0.088, -1.0).normalize()

      // Sky dome
      skyGeo = new THREE.SphereGeometry(1000, 32, 20)
      skyMat = new THREE.ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uSunDir: { value: sunDir },
        },
        side: THREE.BackSide,
        depthWrite: false,
      })
      const skyMesh = new THREE.Mesh(skyGeo, skyMat)
      scene.add(skyMesh)

      // Ocean & wet sand plane
      const segs = isMobile ? 96 : 140
      oceanGeo = new THREE.PlaneGeometry(320, 220, segs, segs)
      oceanGeo.rotateX(-Math.PI / 2)
      oceanMat = new THREE.ShaderMaterial({
        vertexShader: OCEAN_VERTEX_SHADER,
        fragmentShader: OCEAN_FRAGMENT_SHADER,
        uniforms: {
          uTime: { value: 0 },
          uSunDir: { value: sunDir },
        },
      })
      const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat)
      oceanMesh.position.set(0, 0, -90)
      scene.add(oceanMesh)

      // Subtle pointer parallax
      let pointerX = 0
      let pointerY = 0
      let smoothX = 0
      let smoothY = 0

      const onPointerMove = (e) => {
        if (reducedMotion || isMobile) return
        pointerX = (e.clientX / window.innerWidth - 0.5) * 1.4
        pointerY = (e.clientY / window.innerHeight - 0.5) * 0.45
      }

      const onResize = () => {
        if (!container || !renderer || !camera) return
        const w = container.clientWidth || window.innerWidth
        const h = container.clientHeight || window.innerHeight
        camera.aspect = w / h
        camera.updateProjectionMatrix()
        renderer.setSize(w, h)
      }

      window.addEventListener('pointermove', onPointerMove, { passive: true })
      window.addEventListener('resize', onResize, { passive: true })

      const startTime = performance.now()
      const renderFrame = (now) => {
        const elapsed = reducedMotion ? 1.5 : (now - startTime) * 0.001

        skyMat.uniforms.uTime.value = elapsed
        oceanMat.uniforms.uTime.value = elapsed

        if (!reducedMotion) {
          smoothX += (pointerX - smoothX) * 0.03
          smoothY += (pointerY - smoothY) * 0.03

          // Gentle cinematic camera breathing & forward drift
          camera.position.x = Math.sin(elapsed * 0.14) * 0.55 + smoothX
          camera.position.y = 4.1 + Math.sin(elapsed * 0.22) * 0.14 - smoothY * 0.5
          camera.position.z = 18.0 + Math.sin(elapsed * 0.16) * 0.75
          camera.lookAt(smoothX * 1.8, 1.55 - smoothY, -60)
        }

        renderer.render(scene, camera)

        if (!reducedMotion) {
          rafId = requestAnimationFrame(renderFrame)
        }
      }

      rafId = requestAnimationFrame(renderFrame)

      return () => {
        if (rafId) cancelAnimationFrame(rafId)
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('resize', onResize)
        skyGeo?.dispose()
        skyMat?.dispose()
        oceanGeo?.dispose()
        oceanMat?.dispose()
        if (renderer) {
          renderer.dispose()
          if (renderer.domElement?.parentNode === container) {
            container.removeChild(renderer.domElement)
          }
        }
      }
    } catch {
      setWebglFailed(true)
      return undefined
    }
  }, [reducedMotion])

  if (webglFailed) {
    return <div className="fs-fallback-bg" aria-hidden="true" />
  }

  return <div ref={containerRef} className="fs-webgl-container" aria-hidden="true" />
}
