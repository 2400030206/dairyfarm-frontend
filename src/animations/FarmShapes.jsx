import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Batch the solids that move together into a single colored mesh.
function buildGeometry(draw) {
  const parts = []
  const tint = new THREE.Color()
  function add(shape, color, position, size, rotation) {
    const { position: points } = shape.attributes
    const colors = new Float32Array(points.count * 3)
    if (typeof color !== 'function') tint.set(color)
    for (let i = 0; i < points.count; i++) {
      if (typeof color === 'function') tint.set(color(points.getX(i), points.getY(i), points.getZ(i)))
      tint.toArray(colors, i * 3)
    }
    shape.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    shape.deleteAttribute('uv')
    if (size) shape.scale(...size)
    if (rotation) {
      if (rotation.isQuaternion) shape.applyQuaternion(rotation)
      else shape.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)))
    }
    shape.translate(...position)
    parts.push(shape.index ? shape.toNonIndexed() : shape)
  }
  function ball(color, point, size, rotation, segments = 14) {
    add(new THREE.SphereGeometry(1, segments, Math.max(4, Math.round(segments * .7))), color, point, size, rotation)
  }
  function block(color, point, size, rotation) {
    add(new THREE.BoxGeometry(), color, point, size, rotation)
  }
  function rod(color, from, to, base, top = base, sides = 10) {
    const start = new THREE.Vector3(...from)
    const end = new THREE.Vector3(...to)
    const axis = end.clone().sub(start)
    const shape = new THREE.CylinderGeometry(top, base, axis.length(), sides)
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis.normalize())
    add(shape, color, start.lerp(end, .5).toArray(), null, rotation)
  }
  function curve(color, points, radius) {
    const path = new THREE.CatmullRomCurve3(points.map(point => new THREE.Vector3(...point)))
    add(new THREE.TubeGeometry(path, 12, radius, 7), color, [0, 0, 0])
  }
  draw({ ball, block, rod, curve })
  return mergeGeometries(parts)
}

export function Sculpt({ draw, castShadow = true, ...props }) {
  const geometry = useMemo(() => buildGeometry(draw), [draw])
  useEffect(() => () => geometry.dispose(), [geometry])
  return (
    <mesh geometry={geometry} castShadow={castShadow} receiveShadow {...props}>
      <meshLambertMaterial vertexColors />
    </mesh>
  )
}

// Seeded placement keeps wildflowers, grass and foliage still across rerenders.
export function randomSource(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
