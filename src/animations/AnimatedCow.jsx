import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Shadow } from '@react-three/drei'
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three'
import { Sculpt } from './FarmShapes'

const white = '#fff9e8'
const black = '#29282c'
const rose = '#ee988a'
const hoof = '#473738'
const nose = '#803f40'

// Sample the Holstein coat directly on the curved surface, including the far side.
function coat(x, y, z) {
  const u = x + .054 * Math.sin(y * 10 + z * 5) + .024 * Math.sin(z * 19 - y * 8)
  const v = y + .071 * Math.sin(13 * x + z * 9)
  const shoulder = ((u + .7) / .36) ** 2 + ((v - .5) / 1.1) ** 2
  const hip = ((u - .72) / .34) ** 2 + ((v - .25) / .83) ** 2
  const flank = ((u + .008) / .235) ** 2 + ((v + .34) / .37) ** 2
  const back = ((u - .15) / .25) ** 2 + ((v - .89) / .48) ** 2
  return Math.min(shoulder, hip, flank, back) < 1 ? black : white
}

function face(x, y, z) {
  if (x < -.24 + .09 * Math.sin(y * 6 + z) && y > -.44) return black
  if (x > .41 + .05 * Math.cos(y * 10) && y > -.36 + .05 * Math.cos(x * 8)) return black
  return white
}

// Sample markings in sphere UV space so edges stay smooth as the cow moves.
function Markings({ pattern, width, ...props }) {
  const map = useMemo(() => {
    const height = width / 2
    const pixels = new Uint8Array(width * height * 4)
    const dark = [41, 40, 44, 255], light = [255, 249, 232, 255]
    for (let row = 0; row < height; row++) {
      const theta = Math.PI * (1 - (row + .5) / height)
      const y = Math.cos(theta), radius = Math.sin(theta)
      for (let col = 0; col < width; col++) {
        const phi = 2 * Math.PI * (col + .5) / width
        const color = pattern(-radius * Math.cos(phi), y, radius * Math.sin(phi))
        pixels.set(color === black ? dark : light, 4 * (row * width + col))
      }
    }
    const texture = new DataTexture(pixels, width, height)
    texture.colorSpace = SRGBColorSpace
    texture.wrapS = RepeatWrapping
    texture.generateMipmaps = true
    texture.minFilter = LinearMipmapLinearFilter
    texture.magFilter = LinearFilter
    texture.needsUpdate = true
    return texture
  }, [pattern, width])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh castShadow receiveShadow {...props}>
      <sphereGeometry args={[1, 56, 40]} />
      <meshLambertMaterial map={map} />
    </mesh>
  )
}

function torso({ ball, rod, curve }) {
  ball('#f5b2a0', [.6, .669, .02], [.44, .256, .4], null, 22)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = .14 + end * .91
      const z = side * .4
      const foot = x + (end === side ? -.14 : .12)
      const knee = foot + .065
      ball(end === 1 ? black : white, [x, 1.14, z], [.31, .5, .284], null, 23)
      rod(white, [knee, .475, z], [x, 1.18, z], .142, .21, 16)
      ball(white, [knee, .5, z], [.151, .17, .153])
      rod(white, [foot, .144, z], [knee, .5, z], .113, .144, 16)
      rod(hoof, [foot - .028, .018, z], [foot, .206, z], .174, .127, 18)
      curve('#312829', [[foot - .195, .015, z], [foot - .175, .095, z], [foot - .144, .167, z]], .012)
      ball(rose, [.6 + end * .135, .429, side * .141], [.053, .12, .053])
    }
  }
}

function tail({ ball, curve }) {
  curve(white, [[0, 0, 0], [.23, -.08, 0], [.31, -.36, 0], [.34, -.91, 0], [.44, -1.12, 0]], .047)
  ball(black, [.487, -1.24, 0], [.095, .207, .114], [0, 0, .37])
}

function neck({ ball, rod }) {
  ball(white, [0, .015, .48], [.43, .486, .79], null, 32)
  rod('#a93b23', [0, 0, .55], [0, 0, .68], .484, .478, 36)
  ball('#fac248', [0, -.479, .618], [.062, .07, .053])
  rod('#ed9322', [0, -.74, .62], [0, -.53, .62], .148, .092, 14)
  rod('#ffca5b', [0, -.75, .62], [0, -.70, .62], .155, .145, 14)
  ball('#9a541e', [0, -.766, .62], [.039, .051, .039])
}

function head({ ball, rod, curve }) {
  ball(white, [0, -.147, .19], [.47, .399, .434], null, 28)
  ball('#ffb4a2', [0, -.253, .417], [.49, .241, .295], null, 30)
  for (const s of [-1, 1]) {
    // A tapered pair of curved, ivory horns.
    rod('#d4b77c', [.343 * s, .488, -.118], [.448 * s, .694, -.155], .12, .078)
    ball('#e1c28b', [.448 * s, .69, -.155], [.078, .077, .078])
    rod('#ffdfaa', [.448 * s, .69, -.155], [.423 * s, .837, -.124], .079, .015)
    ball('#ffe9bd', [.423 * s, .837, -.124], [.016, .018, .016])
    ball('#622f2b', [.201 * s, -.23, .687], [.074, .048, .019], [.06, s * .28, s * -.27])
    curve(nose, [[s * .34, -.348, .571], [s * .32, -.39, .56], [s * .25, -.41, .56]], .012)
    ball('#f9f1dd', [s * .336, .133, .353], [.131, .151, .109], [0, s * .25, 0], 22)
    ball('#301c17', [s * .351, .13, .377], [.112, .132, .103], null, 23)
    ball('#15131a', [s * .357, .136, .4], [.091, .115, .095], null, 22)
    ball('#ffffff', [s * .36 + .015, .189, .482], [.031, .033, .018])
    ball('#fcfbe7', [s * .36 - .032, .093, .489], [.012, .012, .008])
    curve(black, [[s * .246, .325, .357], [s * .322, .348, .303], [s * .403, .318, .273]], .022)
  }
  ball(white, [-.058, .605, .128], [.15, .143, .191], [0, 0, -.38], 18)
  ball(white, [.07, .573, .224], [.116, .151, .151], [0, 0, .52], 18)
}

function ear({ ball }) {
  ball(black, [.172, 0, 0], [.304, .151, .105], null, 20)
  ball('#efa294', [.208, -.015, .046], [.216, .098, .069], null, 18)
}

function jaw({ ball, curve }) {
  ball('#e28579', [0, -.429, .386], [.369, .131, .247], null, 23)
  curve('#8b4336', [[-.277, -.389, .531], [0, -.427, .631], [.277, -.389, .531]], .016)
  for (let i = 0; i < 3; i++) {
    curve(['#68a42c', '#95be38', '#52892d'][i], [[.225, -.411, .548], [.373, -.419, .612], [.524 + i * .042, -.446 + .088 * i, .704]], .014)
  }
}

export default function AnimatedCow(props) {
  const body = useRef()
  const neckPivot = useRef()
  const skull = useRef()
  const mouth = useRef()
  const ears = useRef([])
  const tailPivot = useRef()
  const elapsed = useRef(0)
  useFrame((_, delta) => {
    const t = (elapsed.current += Math.min(.05, delta))
    const graze = (.5 + .5 * Math.cos(t * .66)) ** 3
    // Hold at ground level between occasional slow glances up.
    const lift = (.5 - .5 * Math.cos(t * .66)) ** 4
    neckPivot.current.rotation.x = .835 - .995 * lift + .023 * Math.sin(t * 2.2)
    neckPivot.current.rotation.y = -.865 + .22 * lift + .061 * Math.sin(t * .92)
    skull.current.rotation.x = .055 + .07 * lift + .02 * Math.cos(t * 2.2)
    skull.current.rotation.z = .047 * Math.sin(t * 1.13)
    body.current.scale.y = 1 + .01 * Math.sin(t * 1.97)
    mouth.current.position.y = -.013 - .019 * Math.sin(t * 6.7)
    mouth.current.position.x = .026 * Math.cos(t * 6.7)
    tailPivot.current.rotation.x = .16 * Math.sin(t * 2.2) + .88 * graze * Math.sin(t * 5)
    tailPivot.current.rotation.z = .084 + .09 * Math.sin(t * 1.58)
    ears.current.forEach((item, i) => {
      const flick = Math.max(0, Math.sin(t * 1.73 + i * 3.14)) ** 12
      item.rotation.z = .052 + .071 * Math.sin(t * 2.31 + i) + flick * .34
    })
  })
  return (
    <group {...props}>
      <Shadow position={[.1, .012, .025]} scale={[4.35, 2.46, 1]} color="#2c451f" opacity={.37} />
      <group ref={body}>
        <Markings pattern={coat} width={1024} position={[.17, 1.36, 0]} scale={[1.45, .85, .75]} />
        <Sculpt draw={torso} />
      </group>
      <group ref={tailPivot} position={[1.47, 1.71, 0]}><Sculpt draw={tail} /></group>
      <group ref={neckPivot} position={[-.904, 1.625, 0]} rotation={[.835, -.865, 0, 'YXZ']}>
        <Sculpt draw={neck} />
        <group position={[0, .04, 1.11]} ref={skull}>
          <Markings pattern={face} width={512} position={[0, .064, -.06]} scale={[.584, .614, .539]} />
          <Sculpt draw={head} />
          <group ref={mouth}><Sculpt draw={jaw} /></group>
          {[-1, 1].map((s, i) => (
            <group key={s} position={[s * .43, .339, -.096]} scale={[s, 1, 1]}>
              <group ref={el => { ears.current[i] = el }} rotation={[0, -.24, .06]}>
                <Sculpt draw={ear} />
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}
