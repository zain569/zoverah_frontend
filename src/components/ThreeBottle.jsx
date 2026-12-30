import { useEffect, useRef } from 'react'
function bottleShape(width, height, radius, THREE) {
  const shape = new THREE.Shape()
  const x = -width / 2
  const y = -height / 2
  shape.moveTo(x + radius, y)
  shape.lineTo(x + width - radius, y)
  shape.quadraticCurveTo(x + width, y, x + width, y + radius)
  shape.lineTo(x + width, y + height - radius)
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  shape.lineTo(x + radius, y + height)
  shape.quadraticCurveTo(x, y + height, x, y + height - radius)
  shape.lineTo(x, y + radius)
  shape.quadraticCurveTo(x, y, x + radius, y)
  return shape
}

function mountScene(element, THREE, reducedMotion) {
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
    camera.position.set(0, 0.25, 8.8)
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    element.prepend(renderer.domElement)

    scene.add(new THREE.HemisphereLight(0xfff5df, 0x563d2c, 2.4))
    const key = new THREE.DirectionalLight(0xfff4dd, 4.2)
    key.position.set(-3.5, 4, 5)
    scene.add(key)
    const rim = new THREE.PointLight(0xd2a45f, 24, 12)
    rim.position.set(3, 1, 3)
    scene.add(rim)

    const bottle = new THREE.Group()
    scene.add(bottle)
    const glass = new THREE.MeshPhysicalMaterial({ color: 0xf0e5d1, metalness: 0.08, roughness: 0.16, transmission: 0.22, transparent: true, opacity: 0.76, thickness: 0.45, ior: 1.42, clearcoat: 1, clearcoatRoughness: 0.12 })
    const bottleBody = new THREE.Mesh(new THREE.ExtrudeGeometry(bottleShape(2.05, 2.72, 0.28, THREE), { depth: 0.78, bevelEnabled: true, bevelSegments: 4, steps: 1, bevelSize: 0.09, bevelThickness: 0.09, curveSegments: 10 }), glass)
    bottleBody.position.z = -0.39
    bottle.add(bottleBody)

    const liquid = new THREE.Mesh(
      new THREE.ExtrudeGeometry(bottleShape(1.73, 1.4, 0.18, THREE), { depth: 0.54, bevelEnabled: true, bevelSegments: 3, bevelSize: 0.04, bevelThickness: 0.04 }),
      new THREE.MeshPhysicalMaterial({ color: 0xb9894a, metalness: 0.12, roughness: 0.2, transmission: 0.08, clearcoat: 0.8 }),
    )
    liquid.position.set(0, -0.58, -0.27)
    bottle.add(liquid)

    const gold = new THREE.MeshStandardMaterial({ color: 0xb89253, metalness: 0.82, roughness: 0.22 })
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.46, 0.45, 48), new THREE.MeshPhysicalMaterial({ color: 0xf3e7d2, roughness: 0.18, metalness: 0.1, transmission: 0.35, transparent: true, opacity: 0.85 }))
    neck.position.y = 1.55
    bottle.add(neck)
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 48), gold)
    collar.position.y = 1.76
    bottle.add(collar)
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.76, 48, 1), new THREE.MeshPhysicalMaterial({ color: 0x33271f, metalness: 0.68, roughness: 0.2, clearcoat: 0.8 }))
    cap.position.y = 2.19
    bottle.add(cap)
    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.525, 0.525, 0.06, 48), gold)
    capBand.position.y = 1.83
    bottle.add(capBand)
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.69, 0.055), new THREE.MeshStandardMaterial({ color: 0xe8decb, metalness: 0.22, roughness: 0.36 }))
    plaque.position.set(0, -0.02, 0.45)
    bottle.add(plaque)
    const seal = new THREE.Mesh(new THREE.CircleGeometry(0.23, 48), new THREE.MeshStandardMaterial({ color: 0xb4935b, metalness: 0.7, roughness: 0.26 }))
    seal.position.set(0, -0.02, 0.49)
    bottle.add(seal)

    const ground = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), new THREE.MeshBasicMaterial({ color: 0x37291e, transparent: true, opacity: 0.11 }))
    ground.scale.set(1.28, 0.2, 1)
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -1.92
    scene.add(ground)

    const sparkleGeometry = new THREE.BufferGeometry()
    const sparklePositions = new Float32Array(54 * 3)
    for (let i = 0; i < 54; i += 1) {
      sparklePositions[i * 3] = (Math.random() - 0.5) * 5.2
      sparklePositions[i * 3 + 1] = (Math.random() - 0.5) * 5.5
      sparklePositions[i * 3 + 2] = (Math.random() - 0.5) * 1.6
    }
    sparkleGeometry.setAttribute('position', new THREE.BufferAttribute(sparklePositions, 3))
    const sparkles = new THREE.Points(sparkleGeometry, new THREE.PointsMaterial({ color: 0xf4e6c9, size: 0.028, transparent: true, opacity: 0.85, sizeAttenuation: true }))
    scene.add(sparkles)

    let width = 0
    let height = 0
    const resize = () => {
      const bounds = element.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      renderer.setSize(width, height, false)
      camera.aspect = width / Math.max(height, 1)
      camera.position.z = width < 540 ? 10 : 8.8
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(element)
    let pointerX = 0
    let pointerY = 0
    const onPointerMove = (event) => {
      const bounds = element.getBoundingClientRect()
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.26
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.14
    }
    element.addEventListener('pointermove', onPointerMove, { passive: true })
    let frame = 0
    const started = performance.now()
    const render = (now) => {
      const time = (now - started) / 1000
      if (!reducedMotion) {
        bottle.rotation.y += (pointerX + Math.sin(time * 0.48) * 0.07 - bottle.rotation.y) * 0.035
        bottle.rotation.x += (-pointerY + Math.sin(time * 0.36) * 0.018 - bottle.rotation.x) * 0.035
        bottle.position.y = Math.sin(time * 0.72) * 0.07
        sparkles.rotation.y = time * 0.018
      }
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }
    frame = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      element.removeEventListener('pointermove', onPointerMove)
      scene.traverse((object) => {
        object.geometry?.dispose()
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
        else object.material?.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
}

export default function ThreeBottle() {
  const host = useRef(null)

  useEffect(() => {
    let disposed = false
    let cleanup = () => {}
    import('three').then((THREE) => {
      if (!disposed && host.current) {
        cleanup = mountScene(host.current, THREE, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      }
    })
    return () => {
      disposed = true
      cleanup()
    }
  }, [])

  return <div className="three-bottle" ref={host} role="img" aria-label="A sculpted Zevorah perfume bottle in a softly lit 3D display"><span className="three-bottle-wordmark">ZEVORAH <i>EAU DE PARFUM</i></span><span className="three-bottle-index">01 <b>—</b> SIGNATURE</span></div>
}
