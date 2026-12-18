import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import AnimatedCow from './AnimatedCow'
import AnimatedGrass from './AnimatedGrass'
import { randomSource, Sculpt } from './FarmShapes'

function barn({ ball, block, rod }) {
  const red = '#c64d2a', trim = '#fff2d2', roof = '#485664'
  block(red, [0, .519, 0], [1.59, 1.04, 1.78])
  block(red, [0, .971, 0], [1.115, 1.115, 1.77], [0, 0, Math.PI / 4])
  for (const side of [-1, 1]) {
    for (let i = -6; i <= 6; i++) {
      block('#a9402b', [side * .795, .51, i * .134], [.02, 1.04, .016])
    }
    block(roof, [side * .453, 1.34, 0], [1.31, .105, 2.05], [0, 0, side * -Math.PI / 4])
    block(trim, [side * .447, 1.342, 1.032], [1.34, .087, .06], [0, 0, side * -Math.PI / 4])
    block(trim, [side * .772, .49, .9], [.077, .98, .062])
    block(trim, [side * .772, .49, -.9], [.077, .98, .062])
    // Double cross-braced doors and a framed loft window.
    block('#8a3322', [side * .201, .385, .907], [.4, .775, .044])
    block(trim, [side * .418, .391, .935], [.058, .78, .054])
    block(trim, [0, .397, .968], [.05, 1.132, .032], [0, 0, side * .789])
    block(trim, [side * .816, .566, .032], [.04, .436, .836])
    for (let i = -1; i <= 1; i++) {
      block('#544a3e', [side * .842, .56, i * .258 + .032], [.025, .323, .212])
    }
  }
  block(trim, [0, .812, .933], [.92, .078, .045])
  block(trim, [0, .39, .943], [.032, .78, .023])
  block(trim, [0, 1.189, .916], [.385, .386, .06])
  block('#5f392c', [0, 1.189, .956], [.315, .319, .056])
  block(trim, [0, 1.189, .996], [.026, .32, .02])
  block(trim, [0, 1.189, .996], [.32, .026, .02])
  // Silo and a metal cap.
  rod('#f2dfa9', [1.06, 0, -.85], [1.06, 1.57, -.85], .355, .355, 24)
  ball(roof, [1.06, 1.552, -.85], [.373, .36, .373], null, 24)
  for (let i = 1; i <= 5; i++) {
    rod('#b9ae95', [1.06, i * .303, -.85], [1.06, i * .303 + .018, -.85], .36, .36, 24)
  }
}

function fence({ block, ball, rod }) {
  const dark = '#955a30', light = '#c88d51'
  for (let n = -6; n <= 6; n++) {
    const x = n * 1.32 + .22
    const height = .87 + Math.sin(n) * .038
    const z = -3.32 + Math.sin(n * .65) * .126
    const dz = Math.sin((n + 1) * .65) * .126 + -3.32 - z
    block(dark, [x, height * .5, z], [.144, height, .144])
    rod(light, [x, height, z], [x, height + .084, z], .11, .016, 4)
    for (const y of [.331, .646]) {
      block(light, [x + .66, y, z + dz / 2], [1.34, .113, .083], [0, -Math.atan2(dz, 1.32), 0])
      ball('#69513b', [x, y, z + .076], [.018, .018, .009], null, 6)
    }
  }
}

function landscape({ ball, rod }) {
  const random = randomSource(42)
  // Successive ridges get lighter in the early morning haze.
  const hills = [
    [-5, -.38, -11.9, 5.2, 1.32, '#589378'], [.4, -.25, -11.9, 4.2, .96, '#62946b'],
    [5.5, -.17, -11.7, 3.87, 1.56, '#7a9e77'], [-1.5, -.59, -10.3, 4.13, 1.32, '#84ac3d'],
    [3.8, -.51, -10.1, 4.25, 1.18, '#78a443'], [-5.55, -.69, -8.6, 4.7, 1.1, '#91b438'],
    [1.23, -.665, -8.4, 4.62, 1.06, '#93be45'], [6, -.53, -8.6, 4.05, 1.16, '#abc645'],
  ]
  for (const [x, y, z, width, height, color] of hills) {
    ball(color, [x, y, z], [width, height, 1.58], null, 32)
  }
  for (let i = 0; i < 48; i++) {
    const x = (random() - .5) * 14
    const z = -8.35 + random() * 2.55
    const h = .25 + random() * .46
    const color = ['#567d38', '#759a31', '#448141', '#598c39'][i % 4]
    if (i % 3 === 0) {
      rod('#854529', [x, 0, z], [x, h, z], .043, .035)
      ball(color, [x, h, z], [.179, .75 * h, .18], null, 12)
    } else ball(color, [x, .122, z], [.375, .55 * h, .28], null, 10)
  }
}

function oak({ ball, rod }) {
  const bark = '#864d2a'
  rod(bark, [0, 0, 0], [.02, 1.85, 0], .143, .063)
  rod(bark, [0, .78, 0], [-.57, 1.57, .08], .085, .031)
  rod(bark, [0, 1.025, 0], [.511, 1.56, .037], .074, .026)
  const leaves = [
    ['#54913d', -.51, 1.664, .005, .584], ['#54983d', .512, 1.68, -.056, .611],
    ['#76ac3a', -.158, 2.056, -.345, .705], ['#478538', -.102, 1.62, .394, .58],
    ['#7bae3b', .29, 2.03, .306, .557], ['#98bf3e', -.184, 2.322, .12, .544],
    ['#659e35', -.573, 2.037, .27, .404],
  ]
  for (const [color, x, y, z, r] of leaves) ball(color, [x, y, z], [r, r * .94, r], null, 13)
}

function cloud({ ball }) {
  const cream = '#fffef6'
  ball(cream, [0, 0, 0], [.99, .131, .187], null, 21)
  ball(cream, [-.42, .13, .01], [.385, .232, .17], null, 15)
  ball(cream, [.027, .182, 0], [.383, .318, .251], null, 17)
  ball(cream, [.437, .095, .01], [.329, .233, .219], null, 14)
}

function wings({ curve }) {
  for (const s of [-1, 1]) curve('#395548', [[0, 0, 0], [s * .07, .061, 0], [s * .158, .057, 0]], .012)
}

function SkyLife({ width, height }) {
  const clouds = useRef()
  const flock = useRef()
  const birds = useRef([])
  const elapsed = useRef(0)
  useFrame((_, delta) => {
    const t = (elapsed.current += Math.min(delta, .05))
    clouds.current.position.x = Math.sin(t * .122) * .384
    flock.current.position.x = Math.cos(.18 * t) * .51
    birds.current.forEach((bird, i) => {
      bird.scale.y = .41 + .715 * Math.sin(t * 4.04 + i)
    })
  })
  // The orthographic camera looks down by atan(1/4).
  const yAt = (screenY, z) => (.825 - screenY) * height / .97014 + .25 * z
  return (
    <>
      <group ref={clouds}>
        <Sculpt draw={cloud} castShadow={false} position={[-width * .399, yAt(.306, -10), -10]} scale={.847} />
        <Sculpt draw={cloud} castShadow={false} position={[width * .39, yAt(.252, -10), -10]} scale={.74} />
        <Sculpt draw={cloud} castShadow={false} position={[width * .095, yAt(.36, -10), -10]} scale={.47} />
      </group>
      <group ref={flock}>
        {[[-.064, .311, .86], [.004, .275, .78], [.066, .296, .67]].map(([x, y, s], i) => (
          <group key={x} position={[x * width, yAt(y, -8.9), -8.9]} scale={s}>
            <group ref={el => { birds.current[i] = el }}><Sculpt draw={wings} castShadow={false} /></group>
          </group>
        ))}
      </group>
    </>
  )
}

function Farm({ onFailure }) {
  const size = useThree(state => state.size)
  const aspect = size.width / Math.max(size.height, 1)
  const height = Math.max(7.15, 5.92 / Math.max(.45, aspect))
  const width = height * aspect
  const focus = height * .325 / .97014
  const clock = useRef(0)
  const offset = useMemo(() => new THREE.Vector2(), [])
  const camera = useThree(state => state.camera)
  const canvas = useThree(state => state.gl.domElement)
  useEffect(() => {
    // Drop the listener before an intentional unmount frees the graphics context.
    canvas.addEventListener('webglcontextlost', onFailure, { once: true })
    return () => canvas.removeEventListener('webglcontextlost', onFailure)
  }, [canvas, onFailure])
  useLayoutEffect(() => {
    camera.zoom = size.height / height
    camera.position.set(0, 5 + focus, 20)
    camera.lookAt(0, focus, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.height, height, focus])
  useFrame(({pointer}, delta) => {
    const t = (clock.current += Math.min(delta, .05))
    offset.lerp(pointer, 1 - Math.exp(-delta * 2))
    camera.position.x = .31 * offset.x + .117 * Math.sin(t * .22)
    camera.position.y = 5 + focus + .16 * offset.y + .063 * Math.cos(t * .31)
    camera.lookAt(0, focus, 0)
  })

  return (
    <>
      <fog attach="fog" args={['#f8f1cf', 24, 38]} />
      <hemisphereLight args={['#fffef4', '#e0d7bd', 1.78]} />
      <directionalLight castShadow position={[5, 8, 4]} color="#fff1cd" intensity={2.2}
        shadow-mapSize={[1024, 1024]} shadow-bias={-.0003} shadow-normalBias={.018}
        shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7}
        shadow-camera-near={.5} shadow-camera-far={26} />
      <directionalLight position={[-4, 3, -4]} color="#f5fbff" intensity={.61} />
      <SkyLife height={height} width={width} />
      <Sculpt draw={landscape} castShadow={false} />
      <Sculpt draw={barn} position={[.216 * width, .007, -6.45]} rotation-y={-.36} scale={.883} />
      <Sculpt draw={oak} position={[-.416 * width, 0, -4.6]} scale={.934} />
      <Sculpt draw={oak} position={[-.29 * width, 0, -6.2]} scale={.533} />
      <Sculpt draw={oak} position={[.482 * width, 0, -4.32]} scale={.642} />
      <Sculpt draw={fence} />
      <AnimatedGrass />
      <AnimatedCow position={[.075, .012, .01]} rotation-y={.082} scale={Math.min(1.233, width * .167)} />
    </>
  )
}

export default function FarmWorld({ active, onFailure }) {
  return (
    <Canvas orthographic flat shadows="percentage" frameloop={active ? 'always' : 'never'}
      style={{ touchAction:'pan-y' }}
      dpr={[1, 1.5]} camera={{ position:[0, 7.39, 20], zoom:100, near:.1, far:60 }}
      gl={{ antialias:true, alpha:true, powerPreference:'low-power' }}
    >
      <Farm onFailure={onFailure} />
    </Canvas>
  )
}
