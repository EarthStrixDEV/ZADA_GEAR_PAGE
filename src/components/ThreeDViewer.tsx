import React, { useRef, useState, useEffect } from 'react'
import { RotateCw, ZoomIn, ZoomOut } from 'lucide-react'

interface Point {
  x: number
  y: number
  z: number
}

interface Edge {
  a: number
  b: number
}

interface ThreeDViewerProps {
  category: string
  productTitle: string
}

export const ThreeDViewer: React.FC<ThreeDViewerProps> = ({ category, productTitle }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  
  // Interaction States
  const [rotation, setRotation] = useState({ x: -20, y: 35 })
  const [scale, setScale] = useState(1.1)
  const [isDragging, setIsDragging] = useState(false)
  const [autoRotate, setAutoRotate] = useState(true)
  
  const lastMousePos = useRef({ x: 0, y: 0 })
  const animationFrameId = useRef<number | null>(null)
  
  // Reset view settings when product changes
  useEffect(() => {
    setRotation({ x: -20, y: 35 })
    setScale(1.1)
    setAutoRotate(true)
  }, [productTitle])

  // Handle Drag-to-Rotate Mouse Events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true)
    setAutoRotate(false)
    lastMousePos.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return
    
    const deltaX = e.clientX - lastMousePos.current.x
    const deltaY = e.clientY - lastMousePos.current.y
    
    setRotation(prev => ({
      x: Math.max(-85, Math.min(85, prev.x + deltaY * 0.5)), // limit vertical rotation
      y: prev.y + deltaX * 0.5
    }))
    
    lastMousePos.current = { x: e.clientX, y: e.clientY }
  }

  const handleMouseUp = () => {
    setIsDragging(false)
  }

  // Handle Touch Events (for Mobile)
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 1) {
      setIsDragging(true)
      setAutoRotate(false)
      lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDragging || e.touches.length !== 1) return
    
    const deltaX = e.touches[0].clientX - lastMousePos.current.x
    const deltaY = e.touches[0].clientY - lastMousePos.current.y
    
    setRotation(prev => ({
      x: Math.max(-85, Math.min(85, prev.x + deltaY * 0.5)),
      y: prev.y + deltaX * 0.5
    }))
    
    lastMousePos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  // Handle Zoom Scroll Wheel
  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const zoomFactor = e.deltaY < 0 ? 1.05 : 0.95
    setScale(prev => Math.max(0.5, Math.min(3.0, prev * zoomFactor)))
  }

  // Rotate point around X axis
  const rotateX = (p: Point, angle: number): Point => {
    const rad = (angle * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)
    return {
      x: p.x,
      y: p.y * cos - p.z * sin,
      z: p.y * sin + p.z * cos
    }
  }

  // Rotate point around Y axis
  const rotateY = (p: Point, angle: number): Point => {
    const rad = (angle * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)
    return {
      x: p.x * cos + p.z * sin,
      y: p.y,
      z: -p.x * sin + p.z * cos
    }
  }

  // Project 3D point to 2D canvas coordinates
  const project = (p: Point, width: number, height: number, currentScale: number) => {
    const fov = 400
    const distance = 400
    const factor = (fov / (p.z + distance)) * currentScale * 1.5
    return {
      x: p.x * factor + width / 2,
      y: p.y * factor + height / 2,
      z: p.z // keep depth for coloring
    }
  }

  // Draw 3D wireframe models based on category
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let localRotationY = rotation.y
    let fanAngle = 0 // animation variable for PC fan rotation

    const renderLoop = () => {
      if (!ctx || !canvas) return

      // Auto rotation
      if (autoRotate && !isDragging) {
        localRotationY += 0.4
      }

      // Handle canvas DPI sizing
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
      }

      // Clear Canvas
      ctx.fillStyle = '#02050b'
      ctx.fillRect(0, 0, width, height)

      // Draw futuristic grid lines on the background floor
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.04)'
      ctx.lineWidth = 1
      for (let i = -100; i <= 100; i += 20) {
        // Horizontal floor grid lines projected
        const p1 = project(rotateY(rotateX({ x: -150, y: 70, z: i }, rotation.x), localRotationY), width, height, scale)
        const p2 = project(rotateY(rotateX({ x: 150, y: 70, z: i }, rotation.x), localRotationY), width, height, scale)
        ctx.beginPath()
        ctx.moveTo(p1.x, p1.y)
        ctx.lineTo(p2.x, p2.y)
        ctx.stroke()

        const p3 = project(rotateY(rotateX({ x: i, y: 70, z: -150 }, rotation.x), localRotationY), width, height, scale)
        const p4 = project(rotateY(rotateX({ x: i, y: 70, z: 150 }, rotation.x), localRotationY), width, height, scale)
        ctx.beginPath()
        ctx.moveTo(p3.x, p3.y)
        ctx.lineTo(p4.x, p4.y)
        ctx.stroke()
      }

      // Define vertices and edges
      let vertices: Point[] = []
      let edges: Edge[] = []
      let extraRender: () => void = () => {}

      // Model generator
      if (category === 'Keyboard') {
        // 1. Keyboard Case Box
        vertices = [
          { x: -110, y: 12, z: -40 },  // 0 bottom-front-left
          { x: 110, y: 12, z: -40 },   // 1 bottom-front-right
          { x: 110, y: 12, z: 40 },    // 2 bottom-back-right
          { x: -110, y: 12, z: 40 },   // 3 bottom-back-left
          { x: -110, y: -8, z: -40 },  // 4 top-front-left
          { x: 110, y: -8, z: -40 },   // 5 top-front-right
          { x: 110, y: -16, z: 40 },   // 6 top-back-right (slanted keyboard)
          { x: -110, y: -16, z: 40 }   // 7 top-back-left (slanted keyboard)
        ]
        
        edges = [
          { a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 0 }, // bottom
          { a: 4, b: 5 }, { a: 5, b: 6 }, { a: 6, b: 7 }, { a: 7, b: 4 }, // top
          { a: 0, b: 4 }, { a: 1, b: 5 }, { a: 2, b: 6 }, { a: 3, b: 7 }  // pillars
        ]

        // Add Keycaps grid
        const keyRows = 4
        const keyCols = 10
        const startIdx = vertices.length
        
        for (let r = 0; r < keyRows; r++) {
          const zPercent = r / (keyRows - 1)
          const z = -30 + zPercent * 60
          // Interpolate heights of top casing
          const topY = -8 + zPercent * (-8) 
          
          for (let c = 0; c < keyCols; c++) {
            const xPercent = c / (keyCols - 1)
            const x = -95 + xPercent * 190
            
            // Draw a tiny dot or cross representing keycap centers
            vertices.push({ x, y: topY - 5, z })
          }
        }

        // Draw connections for keys
        extraRender = () => {
          ctx.fillStyle = '#00f0ff'
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.4)'
          ctx.lineWidth = 1
          
          for (let i = startIdx; i < vertices.length; i++) {
            const rotP = rotateY(rotateX(vertices[i], rotation.x), localRotationY)
            const projP = project(rotP, width, height, scale)
            
            // Draw a glowing cross
            ctx.beginPath()
            ctx.arc(projP.x, projP.y, 2, 0, Math.PI * 2)
            ctx.fill()
            
            // Draw links to adjacent keys to look like matrix
            if (i % keyCols !== startIdx % keyCols && i < vertices.length - 1) {
              const rotPNext = rotateY(rotateX(vertices[i + 1], rotation.x), localRotationY)
              const projPNext = project(rotPNext, width, height, scale)
              ctx.beginPath()
              ctx.moveTo(projP.x, projP.y)
              ctx.lineTo(projPNext.x, projPNext.y)
              ctx.stroke()
            }
          }
        }
      } 
      else if (category === 'Mouse') {
        // 2. Gaming Mouse Model - Curved Cage shape
        const segments = 12
        const rings = 6
        const mouseLen = 70
        const mouseWidth = 45
        const mouseHeight = 28

        for (let r = 0; r <= rings; r++) {
          const theta = (r / rings) * Math.PI
          const y = -Math.cos(theta) * mouseHeight + 10 // dome height offset
          const ringRad = Math.sin(theta)
          
          for (let s = 0; s < segments; s++) {
            const phi = (s / segments) * 2 * Math.PI
            // Elliptic profile
            const x = Math.sin(phi) * mouseWidth * ringRad
            const z = Math.cos(phi) * mouseLen * ringRad
            
            vertices.push({ x, y, z })
          }
        }

        // Connect rings
        for (let r = 0; r < rings; r++) {
          for (let s = 0; s < segments; s++) {
            const curr = r * segments + s
            const next = r * segments + ((s + 1) % segments)
            const down = (r + 1) * segments + s
            
            edges.push({ a: curr, b: next })
            edges.push({ a: curr, b: down })
          }
        }

        // Draw scroll wheel
        const wheelStart = vertices.length
        vertices.push({ x: 0, y: -23, z: -40 })
        vertices.push({ x: 0, y: -23, z: -25 })
        vertices.push({ x: 0, y: -13, z: -25 })
        vertices.push({ x: 0, y: -13, z: -40 })

        edges.push({ a: wheelStart, b: wheelStart + 1 })
        edges.push({ a: wheelStart + 1, b: wheelStart + 2 })
        edges.push({ a: wheelStart + 2, b: wheelStart + 3 })
        edges.push({ a: wheelStart + 3, b: wheelStart })
      } 
      else if (category === 'Audio') {
        // 3. Headset Model (Headband + Cups)
        // Headband Arc
        const arcSteps = 16
        for (let i = 0; i <= arcSteps; i++) {
          const percent = i / arcSteps
          const angle = Math.PI + percent * Math.PI // semi-circle arc
          const x = Math.cos(angle) * 75
          const y = Math.sin(angle) * 75 - 10
          vertices.push({ x, y, z: 0 })
        }
        for (let i = 0; i < arcSteps; i++) {
          edges.push({ a: i, b: i + 1 })
        }

        // Left Cup
        const cupLeftIdx = vertices.length
        const cupR = 25
        for (let a = 0; a < 8; a++) {
          const angle = (a / 8) * Math.PI * 2
          const y = Math.cos(angle) * cupR - 10
          const z = Math.sin(angle) * cupR
          
          vertices.push({ x: -75, y, z })      // Outer circle
          vertices.push({ x: -63, y, z })      // Inner circle
        }
        for (let a = 0; a < 8; a++) {
          const curr = cupLeftIdx + a * 2
          const next = cupLeftIdx + ((a + 1) % 8) * 2
          
          edges.push({ a: curr, b: curr + 1 }) // link inner-outer
          edges.push({ a: curr, b: next })     // outer ring link
          edges.push({ a: curr + 1, b: next + 1 }) // inner ring link
        }

        // Right Cup
        const cupRightIdx = vertices.length
        for (let a = 0; a < 8; a++) {
          const angle = (a / 8) * Math.PI * 2
          const y = Math.cos(angle) * cupR - 10
          const z = Math.sin(angle) * cupR
          
          vertices.push({ x: 75, y, z })       // Outer circle
          vertices.push({ x: 63, y, z })       // Inner circle
        }
        for (let a = 0; a < 8; a++) {
          const curr = cupRightIdx + a * 2
          const next = cupRightIdx + ((a + 1) % 8) * 2
          
          edges.push({ a: curr, b: curr + 1 }) // link inner-outer
          edges.push({ a: curr, b: next })     // outer ring link
          edges.push({ a: curr + 1, b: next + 1 }) // inner ring link
        }
      } 
      else if (category === 'Monitor') {
        // 4. Curved Monitor Screen
        const monitorWidth = 140
        const monitorHeight = 70
        const curveDepth = 20

        // Front Face mesh
        const gridX = 8
        const gridY = 4
        const screenStart = vertices.length

        for (let gy = 0; gy < gridY; gy++) {
          const yPercent = gy / (gridY - 1)
          const y = -monitorHeight / 2 + yPercent * monitorHeight
          
          for (let gx = 0; gx < gridX; gx++) {
            const xPercent = gx / (gridX - 1)
            const x = -monitorWidth / 2 + xPercent * monitorWidth
            // Curvature formula along Z-axis
            const z = (Math.pow(xPercent - 0.5, 2) * 4) * -curveDepth
            
            vertices.push({ x, y, z })
          }
        }

        // Connect Grid
        for (let gy = 0; gy < gridY; gy++) {
          for (let gx = 0; gx < gridX; gx++) {
            const curr = screenStart + gy * gridX + gx
            
            if (gx < gridX - 1) {
              edges.push({ a: curr, b: curr + 1 }) // horizontal link
            }
            if (gy < gridY - 1) {
              edges.push({ a: curr, b: curr + gridX }) // vertical link
            }
          }
        }

        // Monitor Stand & Base
        const standStart = vertices.length
        vertices.push({ x: 0, y: 0, z: -10 })     // Screen mount point
        vertices.push({ x: 0, y: 55, z: 20 })      // Base neck bottom
        vertices.push({ x: -40, y: 55, z: 40 })    // Left base foot
        vertices.push({ x: 40, y: 55, z: 40 })     // Right base foot
        vertices.push({ x: 0, y: 55, z: -15 })     // Back base heel

        edges.push({ a: standStart, b: standStart + 1 })
        edges.push({ a: standStart + 1, b: standStart + 2 })
        edges.push({ a: standStart + 1, b: standStart + 3 })
        edges.push({ a: standStart + 1, b: standStart + 4 })
      } 
      else if (category === 'Components') {
        // 5. Liquid Cooler / Fan Heatsink Board
        // Heatsink block base
        vertices = [
          { x: -50, y: 50, z: -10 },   // 0
          { x: 50, y: 50, z: -10 },    // 1
          { x: 50, y: -50, z: -10 },   // 2
          { x: -50, y: -50, z: -10 },  // 3
          { x: -50, y: 50, z: 10 },    // 4
          { x: 50, y: 50, z: 10 },     // 5
          { x: 50, y: -50, z: 10 },    // 6
          { x: -50, y: -50, z: 10 },   // 7
        ]
        edges = [
          { a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 0 },
          { a: 4, b: 5 }, { a: 5, b: 6 }, { a: 6, b: 7 }, { a: 7, b: 4 },
          { a: 0, b: 4 }, { a: 1, b: 5 }, { a: 2, b: 6 }, { a: 3, b: 7 },
        ]

        // Add Rotating Fan Blades on front face
        fanAngle += 4 // speed of fan rotation
        const fanCenter = { x: 0, y: 0, z: 12 }
        const fanRadius = 38
        const numBlades = 7
        const bladeStart = vertices.length
        
        // Add fan center vertex
        vertices.push(fanCenter)

        for (let i = 0; i < numBlades; i++) {
          const angle = ((i / numBlades) * 360 + fanAngle) * Math.PI / 180
          const x = Math.cos(angle) * fanRadius
          const y = Math.sin(angle) * fanRadius
          
          vertices.push({ x, y, z: 12 })
        }

        // Draw Fan Blade lines
        extraRender = () => {
          ctx.strokeStyle = 'rgba(0, 240, 255, 0.7)'
          ctx.lineWidth = 2
          
          const rotCenter = rotateY(rotateX(vertices[bladeStart], rotation.x), localRotationY)
          const projCenter = project(rotCenter, width, height, scale)
          
          for (let i = 1; i <= numBlades; i++) {
            const rotTip = rotateY(rotateX(vertices[bladeStart + i], rotation.x), localRotationY)
            const projTip = project(rotTip, width, height, scale)
            
            ctx.beginPath()
            ctx.moveTo(projCenter.x, projCenter.y)
            ctx.lineTo(projTip.x, projTip.y)
            ctx.stroke()

            // Draw a circle connecting fan blades outer tip
            if (i > 0) {
              const nextIdx = i === numBlades ? 1 : i + 1
              const rotTipNext = rotateY(rotateX(vertices[bladeStart + nextIdx], rotation.x), localRotationY)
              const projTipNext = project(rotTipNext, width, height, scale)
              
              ctx.beginPath()
              ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)'
              ctx.moveTo(projTip.x, projTip.y)
              ctx.lineTo(projTipNext.x, projTipNext.y)
              ctx.stroke()
            }
          }
        }
      } 
      else {
        // 6. Accessories - Curved Coiled Cable on deskmat flat plane
        // Flat deskmat base plane
        vertices = [
          { x: -90, y: 40, z: -50 },
          { x: 90, y: 40, z: -50 },
          { x: 90, y: 40, z: 50 },
          { x: -90, y: 40, z: 50 }
        ]
        edges = [
          { a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 0 }
        ]

        // Coiled cable coil spiral vertices
        const coilStart = vertices.length
        const totalLoops = 15
        const loopSegments = 12
        const coilRadius = 12
        const coilLength = 120

        for (let i = 0; i <= totalLoops * loopSegments; i++) {
          const t = i / (totalLoops * loopSegments)
          const angle = t * totalLoops * 2 * Math.PI
          // Spiral cylinder details
          const x = -coilLength / 2 + t * coilLength
          const y = 20 + Math.cos(angle) * coilRadius
          const z = Math.sin(angle) * coilRadius
          
          vertices.push({ x, y, z })
        }

        for (let i = 0; i < totalLoops * loopSegments; i++) {
          edges.push({ a: coilStart + i, b: coilStart + i + 1 })
        }
      }

      // Project vertices to 2D
      const projected = vertices.map(v => {
        const rot = rotateY(rotateX(v, rotation.x), localRotationY)
        return project(rot, width, height, scale)
      })

      // Sort edges based on average Z-depth of their vertices (simple Painter's Algorithm)
      const sortedEdges = edges
        .map(e => {
          const zDepth = (projected[e.a].z + projected[e.b].z) / 2
          return { edge: e, depth: zDepth }
        })
        .sort((a, b) => b.depth - a.depth) // draw back items first

      // Draw Edges
      sortedEdges.forEach(({ edge }) => {
        const p1 = projected[edge.a]
        const p2 = projected[edge.b]

        // Cyber color theme mapping based on Z depth for hologram coloring
        const depthOpacity = Math.max(0.1, Math.min(1.0, 1 - (p1.z + 100) / 250))
        
        ctx.strokeStyle = category === 'Keyboard' || category === 'Components'
          ? `rgba(0, 240, 255, ${depthOpacity * 0.8})` // Cyan glow
          : `rgba(59, 130, 246, ${depthOpacity * 0.9})` // Blue glow
          
        ctx.lineWidth = edge.a < 8 && category !== 'Audio' ? 2 : 1.2

        ctx.beginPath()
        ctx.moveTo(p1.x, p1.y)
        ctx.lineTo(p2.x, p2.y)
        ctx.stroke()
      })

      // Run extra rendering functions (like Keycap crosses or Fan blades)
      extraRender()

      // Canvas boundary box UI overlay
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)'
      ctx.lineWidth = 1
      ctx.strokeRect(10, 10, width - 20, height - 20)

      // Subtly flash corner markers
      const markLen = 10
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.5)'
      
      // Top Left Corner
      ctx.beginPath()
      ctx.moveTo(10, 10 + markLen); ctx.lineTo(10, 10); ctx.lineTo(10 + markLen, 10); ctx.stroke()
      // Top Right
      ctx.beginPath()
      ctx.moveTo(width - 10, 10 + markLen); ctx.lineTo(width - 10, 10); ctx.lineTo(width - 10 - markLen, 10); ctx.stroke()
      // Bottom Left
      ctx.beginPath()
      ctx.moveTo(10, height - 10 - markLen); ctx.lineTo(10, height - 10); ctx.lineTo(10 + markLen, height - 10); ctx.stroke()
      // Bottom Right
      ctx.beginPath()
      ctx.moveTo(width - 10, height - 10 - markLen); ctx.lineTo(width - 10, height - 10); ctx.lineTo(width - 10 - markLen, height - 10); ctx.stroke()

      animationFrameId.current = requestAnimationFrame(renderLoop)
    }

    renderLoop()

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current)
      }
    }
  }, [category, rotation, scale, isDragging, autoRotate])

  return (
    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '15px' }}>
      <div 
        style={{ 
          position: 'relative', 
          width: '100%', 
          height: '320px', 
          borderRadius: '16px', 
          overflow: 'hidden', 
          border: '1px solid var(--border-color)',
          background: '#02050b'
        }}
      >
        <canvas
          ref={canvasRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
          onWheel={handleWheel}
          style={{ width: '100%', height: '100%', display: 'block', cursor: isDragging ? 'grabbing' : 'grab' }}
        />
        
        {/* Hologram HUD Overlay */}
        <div 
          style={{ 
            position: 'absolute', 
            top: '20px', 
            left: '20px', 
            fontFamily: 'var(--font-mono)', 
            fontSize: '11px', 
            color: 'var(--accent-cyan)', 
            textShadow: '0 0 5px rgba(0, 240, 255, 0.4)',
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px'
          }}
        >
          <span>CAD_MODE: ACTIVE // wireframe</span>
          <span>MODEL: {category.toUpperCase()}_MESH</span>
          <span>SCALE: {scale.toFixed(2)}X</span>
        </div>

        <div 
          style={{ 
            position: 'absolute', 
            top: '20px', 
            right: '20px', 
            fontFamily: 'var(--font-mono)', 
            fontSize: '11px', 
            color: 'var(--text-gray)',
            pointerEvents: 'none'
          }}
        >
          <span>ROT: X={Math.round(rotation.x)}° Y={Math.round(rotation.y)}°</span>
        </div>

        <div 
          style={{ 
            position: 'absolute', 
            bottom: '20px', 
            left: '20px', 
            fontFamily: 'var(--font-mono)', 
            fontSize: '10px', 
            color: 'rgba(255,255,255,0.3)',
            pointerEvents: 'none'
          }}
        >
          🖱️ Drag to rotate // Scroll to zoom
        </div>
      </div>

      {/* Control Buttons */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          gap: '12px',
          background: 'var(--bg-navy-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '8px',
          padding: '8px 16px'
        }}
      >
        <button 
          onClick={() => setScale(prev => Math.max(0.5, prev - 0.15))}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-white)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px'
          }}
          title="Zoom Out"
        >
          <ZoomOut size={16} /> Zoom Out
        </button>

        <span style={{ color: 'var(--border-color)' }}>|</span>

        <button 
          onClick={() => setAutoRotate(prev => !prev)}
          style={{
            background: autoRotate ? 'rgba(0, 240, 255, 0.08)' : 'transparent',
            border: autoRotate ? '1px solid rgba(0, 240, 255, 0.25)' : '1px solid transparent',
            color: autoRotate ? 'var(--accent-cyan)' : 'var(--text-white)',
            borderRadius: '4px',
            cursor: 'pointer',
            padding: '4px 8px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px',
            transition: 'var(--transition-smooth)'
          }}
        >
          <RotateCw size={14} className={autoRotate ? 'logo-icon' : ''} /> {autoRotate ? 'Auto Orbit ON' : 'Auto Orbit OFF'}
        </button>

        <span style={{ color: 'var(--border-color)' }}>|</span>

        <button 
          onClick={() => setScale(prev => Math.min(3.0, prev + 0.15))}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-white)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '13px'
          }}
          title="Zoom In"
        >
          <ZoomIn size={16} /> Zoom In
        </button>
      </div>
    </div>
  )
}
