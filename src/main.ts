import * as THREE from 'three'

const canvas = document.querySelector('canvas')!

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
const scene = new THREE.Scene()
const camera = new THREE.OrthographicCamera(-2.6, 2.6, 2.6, -2.6, 0.1, 20)
camera.position.z = 6

const rock = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1.24),
  new THREE.MeshNormalMaterial({ flatShading: true }),
)
rock.rotation.set(0.2, 0.4, 0.7)
scene.add(rock)
for (const radius of [1.75, 2.2]) {
  const orbit = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.015, 6, 96),
    new THREE.MeshBasicMaterial({ color: 0xf9b969 }),
  )
  orbit.rotation.set(1.1, 0.3, 0.2)
  scene.add(orbit)
}
renderer.render(scene, camera)
