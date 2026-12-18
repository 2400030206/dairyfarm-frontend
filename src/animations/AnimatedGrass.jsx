import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { randomSource, Sculpt } from './FarmShapes'

// All blades share one geometry, one material and a single wind uniform.
function blades() {
  const random = randomSource(85)
  const positions = []
  const colors = []
  const normal = []
  const root = new THREE.Color('#6d9939')
  const tips = ['#9cca44', '#9cc541', '#c4d960', '#659638', '#6eae46'].map(c => new THREE.Color(c))
  for (let clump = 0; clump < 3100; clump++) {
    const x = (random() - .5) * 15
    const z = random() * 10 - 4.1
    const h = (.048 + random() * .1) * (z < 1 ? .77 : 1 + .18 * z)
    const tip = tips[Math.floor(random() * tips.length)]
    for (let i = -1; i <= 1; i++) {
      const px = x + .028 * i
      const width = .01 + random() * .016
      positions.push(px - width, 0, z, px + width, 0, z, px + h * .48 * i, h * (.725 + random() * .5), z + .034)
      for (const color of [root, root, tip]) {
        colors.push(color.r, color.g, color.b)
        normal.push(0, 1, 0)
      }
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geometry
}

function wildflowers({ ball, rod }) {
  const random = randomSource(810)
  for (let i = 0; i < 120; i++) {
    const x = (random() - .5) * 12
    const z = random() * 8.5 - 3
    if (Math.abs(x) < 2 && z < 1.23) continue
    const h = .12 + random() * .13 + Math.max(z, 0) * .024
    const scale = h * (.12 + random() * .09)
    const color = random() > .38 ? '#fff8dc' : '#ffbd2e'
    rod('#477e2a', [x, .001, z], [x, h, z], .011, .005, 5)
    for (let j = 0; j < 5; j++) {
      const a = j * Math.PI * .4 + i
      const offset = Math.sin(a) * scale * .79
      ball(color, [x + Math.cos(a) * scale, h + offset, z - offset * .8], [scale * .77, scale * .61, scale * .59], null, 6)
    }
    ball('#ed9021', [x, h + .012, z + .01], [scale * .71, scale * .67, scale * .71], null, 6)
  }
}

export default function AnimatedGrass() {
  const geometry = useMemo(blades, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  const time = useMemo(() => ({ value: 0 }), [])
  const wind = useMemo(() => shader => {
    shader.uniforms.farmTime = time
    shader.vertexShader = 'uniform float farmTime;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       transformed.x += position.y * (0.20 + 0.28 * sin(farmTime * 1.55 + position.z * 1.7 + position.x * 1.8));`,
    )
  }, [time])
  useFrame((_, delta) => { time.value += Math.min(delta, .05) })
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, -.004, -.4]} receiveShadow>
        <planeGeometry args={[28, 17]} />
        <meshLambertMaterial color="#8ab94b" />
      </mesh>
      <mesh geometry={geometry} receiveShadow>
        <meshLambertMaterial vertexColors onBeforeCompile={wind} />
      </mesh>
      <Sculpt draw={wildflowers} castShadow={false} />
    </>
  )
}
