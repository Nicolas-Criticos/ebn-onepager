import { useEffect, useRef, useState } from 'react'

const MAIL = 'mailto:nicolas.criticos98@gmail.com?subject=Book a Call — EBN'

/* ─── Organic Futurism Canvas ─── */
function CanvasBg() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let animId, W, H
    let branches = [], nodes = [], pulses = [], particles = []

    const G  = 'rgba(26,61,43,'
    const GL = 'rgba(45,90,64,'
    const C  = 'rgba(184,115,51,'

    function resize() {
      W = canvas.width  = window.innerWidth
      H = canvas.height = window.innerHeight
      branches = []; nodes = []; pulses = []; particles = []
      init()
    }

    /* ── Branch / Root / Leaf system ── */
    class Branch {
      constructor(x, y, angle, depth, length, isRoot) {
        this.x1 = x; this.y1 = y
        this.angle = angle
        this.depth = depth
        this.length = length
        this.isRoot = isRoot
        this.x2 = x + Math.cos(angle) * length
        this.y2 = y + Math.sin(angle) * length
        this.opacity = Math.max(0.04, (isRoot ? 0.18 : 0.22) - depth * 0.028)
        this.width = Math.max(0.3, (isRoot ? 1.4 : 1.8) - depth * 0.22)
        // Growing leaf buds at tips (shallow depth only)
        this.hasLeaf = depth >= 4 && Math.random() < 0.55
        this.leafSize = 3 + Math.random() * 5
        this.leafPhase = Math.random() * Math.PI * 2
        this.leafOpacity = 0.06 + Math.random() * 0.1
      }
    }

    function growBranch(x, y, angle, depth, length, isRoot) {
      if (depth > 6 || length < 8) return
      const b = new Branch(x, y, angle, depth, length, isRoot)
      branches.push(b)
      const spread = isRoot ? 0.7 : 0.55
      if (Math.random() < 0.75) growBranch(b.x2, b.y2, angle + (Math.random()-0.5)*spread, depth+1, length*(0.58+Math.random()*0.18), isRoot)
      if (Math.random() < 0.5)  growBranch(b.x2, b.y2, angle - (Math.random()-0.5)*spread, depth+1, length*(0.48+Math.random()*0.18), isRoot)
    }

    /* ── Electrical nodes ── */
    class Node {
      constructor() {
        this.x = Math.random() * W
        this.y = Math.random() * H
        this.vx = (Math.random()-0.5) * 0.2
        this.vy = (Math.random()-0.5) * 0.2
        this.r = 1 + Math.random() * 1.5
        this.opacity = 0.1 + Math.random() * 0.15
        this.phase = Math.random() * Math.PI * 2
        this.copper = Math.random() < 0.18
      }
    }

    /* ── Spark pulse along a branch ── */
    function spawnBranchPulse() {
      if (!branches.length) return
      const b = branches[Math.floor(Math.random() * branches.length)]
      if (b.depth > 3) return
      pulses.push({
        x1: b.x1, y1: b.y1, x2: b.x2, y2: b.y2,
        t: 0, life: 0.8 + Math.random() * 1.0,
        copper: Math.random() < 0.3
      })
    }

    /* ── Node-to-node pulse ── */
    function spawnNodePulse() {
      if (nodes.length < 2) return
      const a = nodes[Math.floor(Math.random()*nodes.length)]
      const b = nodes[Math.floor(Math.random()*nodes.length)]
      const d = Math.hypot(a.x-b.x, a.y-b.y)
      if (d < 50 || d > 260) return
      pulses.push({ x1:a.x, y1:a.y, x2:b.x, y2:b.y, t:0, life:0.5+Math.random()*0.7, copper:Math.random()<0.25 })
    }

    function init() {
      // Upward branches from bottom (trees)
      const treeCount = Math.max(2, Math.floor(W / 380))
      for (let i = 0; i < treeCount; i++) {
        const x = (0.1 + (i / treeCount) * 0.8 + Math.random() * 0.08) * W
        const y = H + 10
        growBranch(x, y, -Math.PI/2 + (Math.random()-0.5)*0.3, 0, 90+Math.random()*60, false)
      }
      // Root-like branches from bottom corners
      growBranch(0, H, -Math.PI/4 + Math.random()*0.3, 0, 80+Math.random()*50, true)
      growBranch(W, H, -Math.PI*3/4 + Math.random()*0.3, 0, 80+Math.random()*50, true)
      // Side roots
      growBranch(-10, H*0.7, 0, 0, 70+Math.random()*40, true)
      growBranch(W+10, H*0.7, Math.PI, 0, 70+Math.random()*40, true)

      // Electrical nodes
      const nCount = Math.floor((W * H) / 28000)
      for (let i = 0; i < nCount; i++) nodes.push(new Node())
    }

    function draw() {
      ctx.clearRect(0, 0, W, H)

      // Draw branches + leaves
      branches.forEach(b => {
        ctx.beginPath()
        ctx.moveTo(b.x1, b.y1)
        ctx.lineTo(b.x2, b.y2)
        ctx.strokeStyle = (b.isRoot ? G : GL) + b.opacity + ')'
        ctx.lineWidth = b.width
        ctx.lineCap = 'round'
        ctx.stroke()

        // Leaf bud at tip
        if (b.hasLeaf) {
          b.leafPhase += 0.008
          const breathe = Math.sin(b.leafPhase) * 0.3 + 0.7
          const lx = b.x2 + Math.cos(b.angle) * 4
          const ly = b.y2 + Math.sin(b.angle) * 4
          // Small ellipse leaf
          ctx.save()
          ctx.translate(lx, ly)
          ctx.rotate(b.angle + Math.PI/6)
          ctx.beginPath()
          ctx.ellipse(0, 0, b.leafSize * breathe, b.leafSize * 0.4 * breathe, 0, 0, Math.PI*2)
          ctx.fillStyle = GL + (b.leafOpacity * breathe) + ')'
          ctx.fill()
          ctx.restore()
        }
      })

      // Electrical nodes + connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        a.x += a.vx; a.y += a.vy
        if (a.x < -20 || a.x > W+20) a.vx *= -1
        if (a.y < -20 || a.y > H+20) a.vy *= -1
        a.phase += 0.01
        const osc = Math.sin(a.phase) * 0.5 + 0.5
        const col = a.copper ? C : G

        for (let j = i+1; j < nodes.length; j++) {
          const b = nodes[j]
          const dist = Math.hypot(a.x-b.x, a.y-b.y)
          if (dist < 160) {
            const alpha = (1-dist/160) * 0.08 * osc
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = G + alpha + ')'
            ctx.lineWidth = 0.4; ctx.stroke()
          }
        }
        // Node dot
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r * (0.7 + osc*0.3), 0, Math.PI*2)
        ctx.fillStyle = col + (a.opacity * osc) + ')'
        ctx.fill()
      }

      // Pulses
      if (Math.random() < 0.06) spawnBranchPulse()
      if (Math.random() < 0.03) spawnNodePulse()

      pulses = pulses.filter(p => {
        p.t += 0.014
        if (p.t >= p.life) return false
        const progress = p.t / p.life
        const alpha = Math.sin(progress * Math.PI) * 0.65
        const px = p.x1 + (p.x2 - p.x1) * progress
        const py = p.y1 + (p.y2 - p.y1) * progress
        const col = p.copper ? C : G

        // Trail line
        ctx.beginPath(); ctx.moveTo(p.x1, p.y1); ctx.lineTo(p.x2, p.y2)
        ctx.strokeStyle = col + (alpha * 0.2) + ')'
        ctx.lineWidth = 0.6; ctx.stroke()

        // Spark head glow
        const grd = ctx.createRadialGradient(px, py, 0, px, py, 6)
        grd.addColorStop(0, col + alpha + ')')
        grd.addColorStop(1, col + '0)')
        ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI*2)
        ctx.fillStyle = grd; ctx.fill()

        // Bright core
        ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI*2)
        ctx.fillStyle = col + Math.min(1, alpha * 1.5) + ')'
        ctx.fill()
        return true
      })

      animId = requestAnimationFrame(draw)
    }

    window.addEventListener('resize', resize)
    resize()
    animId = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas id="canvas-bg" ref={ref} />
}

/* ─── Pain points ─── */
const pains = [
  { n:'01', title:'Manual Data Entry', desc:'Hours lost to re-entering the same information across spreadsheets, emails, and systems that cannot speak to each other.' },
  { n:'02', title:'Delayed Decisions', desc:'Leaders making calls on outdated reports. By the time the data is ready, the moment has passed.' },
  { n:'03', title:'Broken Handoffs', desc:'Tasks falling through the gap between departments. No clear owner, no paper trail, no accountability.' },
  { n:'04', title:'Reactive Operations', desc:'Teams permanently firefighting rather than building. Problems compound because the system offers no early warning.' },
  { n:'05', title:'Communication Overhead', desc:'Too many messages to locate one piece of information. Status updates that exist only in someone\'s inbox.' },
  { n:'06', title:'Invoicing & Cash Flow Lag', desc:'Billing delays caused by manual generation, lost approvals, and no visibility into outstanding payments.' },
  { n:'07', title:'Scaling Bottlenecks', desc:'Growth stalls because processes that worked at ten people collapse at fifty. The business outgrows its own infrastructure.' },
]

/* ─── 3D Systems Graph (Obsidian‐style force graph) ─── */
import * as THREE from 'three'
import ForceGraph3D from '3d-force-graph'
import SpriteText from 'three-spritetext'

const SILO_NODES = [
  { id:'comm',    name:'Communication', group:'silo', val:7, color:'#b87333', sub:'Messages · calls' },
  { id:'schedule',name:'Scheduling',    group:'silo', val:7, color:'#a08060', sub:'Calendar · time' },
  { id:'finance', name:'Finance',       group:'silo', val:7, color:'#5a8a6a', sub:'Billing · budgets' },
  { id:'projects',name:'Projects',      group:'silo', val:7, color:'#b87333', sub:'Tasks · progress' },
  { id:'knowledge',name:'Knowledge',    group:'silo', val:7, color:'#a08060', sub:'Notes · learning' },
  { id:'ops',     name:'Operations',    group:'silo', val:7, color:'#8a7258', sub:'Workflows · logistics' },
  { id:'auto',    name:'Automation',    group:'silo', val:7, color:'#5a8a6a', sub:'AI · integrations' },
]
const BRAIN_NODE = { id:'brain', name:'EBN System Brain', group:'brain', val:28, color:'#1a3d2b',
  sub:'The intelligence layer' }
const GRAPH_LINKS = SILO_NODES.map(n => ({ source: n.id, target: 'brain' }))

/* Fixed sphere layout — static 3D constellation (3D drag is just a bonus) */
const SPHERE_R = 55
SILO_NODES.forEach((n, i) => {
  const y = 1 - (i / (SILO_NODES.length - 1)) * 2        // -1..1
  const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y))
  const theta = i * 2.399963                               // golden angle
  n.x = Math.cos(theta) * radiusAtY * SPHERE_R
  n.y = y * SPHERE_R
  n.z = Math.sin(theta) * radiusAtY * SPHERE_R
  n.fx = n.x; n.fy = n.y; n.fz = n.z
})
BRAIN_NODE.x = 0; BRAIN_NODE.y = 0; BRAIN_NODE.z = 0
BRAIN_NODE.fx = 0; BRAIN_NODE.fy = 0; BRAIN_NODE.fz = 0

/* Solid bubble with heading + subtitle rendered on it */
function makeNodeFactory(selectedId) {
  return (node) => {
    const group = new THREE.Group()
    const isBrain = node.group === 'brain'
    const isSelected = selectedId != null && selectedId === node.id
    const isDimmed = selectedId != null && !isSelected
    const r = isBrain ? 24 : 18
    const baseColor = isBrain ? '#2d5a40' : (node.color || '#b87333')

    const geo = new THREE.SphereGeometry(r, 32, 32)
    const mat = new THREE.MeshPhongMaterial({
      color: baseColor,
      transparent: true,
      opacity: isDimmed ? 0.35 : 0.94,
      emissive: baseColor,
      emissiveIntensity: isBrain ? 0.32 : 0.06,
      depthWrite: false,
      shininess: 30,
    })
    group.add(new THREE.Mesh(geo, mat))

    const FONT = "'Cormorant Garamond', serif"
    const textOpacity = isDimmed ? 0.15 : 1

    const nameT = new SpriteText(node.name, isBrain ? 5 : 4.4)
    nameT.color = '#ffffff'
    nameT.strokeColor = '#0a1a10'
    nameT.strokeWidth = 3
    nameT.fontFace = FONT
    nameT.fontWeight = '600'
    nameT.backgroundColor = false
    nameT.material.depthTest = false
    nameT.material.transparent = true
    nameT.material.opacity = textOpacity
    nameT.renderOrder = 999
    nameT.position.y = isBrain ? 6 : 4.5
    group.add(nameT)

    if (node.sub) {
      const subT = new SpriteText(node.sub, isBrain ? 3 : 2.7)
      subT.color = '#f5efe4'
      subT.strokeColor = '#0a1a10'
      subT.strokeWidth = 2
      subT.fontFace = FONT
      subT.fontWeight = '500'
      subT.backgroundColor = false
      subT.material.depthTest = false
      subT.material.transparent = true
      subT.material.opacity = textOpacity
      subT.renderOrder = 999
      subT.position.y = isBrain ? -5 : -3.5
      group.add(subT)
    }

    return group
  }
}

function BuildSection() {
  const [connected, setConnected] = useState(false)
  const [selected, setSelected] = useState(null)
  const containerRef = useRef(null)
  const graphRef = useRef(null)
  const selectedRef = useRef(null)

  /* Initialise the 3D graph once — static layout, no auto-rotation */
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const h = Math.max(440, Math.min(580, window.innerHeight * 0.72))
    const graph = ForceGraph3D()(el)
      .backgroundColor('#0a1a10')
      .width(el.offsetWidth)
      .height(h)
      .showNavInfo(false)
      .nodeVal(n => n.val)
      .nodeThreeObject(makeNodeFactory(null))
      .onNodeClick(node => {
        if (node.group === 'brain') return
        setSelected(node.id)
        /* gentle orbit so the clicked node fronts the camera (quirk only) */
        const nx = node.x || 0, ny = node.y || 0, nz = node.z || 0
        const r = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1
        const dist = 150
        graph.cameraPosition(
          { x: nx / r * dist, y: ny / r * dist + 8, z: nz / r * dist },
          { x: 0, y: 0, z: 0 },
          900
        )
      })
      .onBackgroundClick(() => {
        setSelected(null)
        graph.zoomToFit(800, 30)
      })
      .linkColor(() => 'rgba(90,138,106,0.35)')
      .linkWidth(1.2)
      .linkDirectionalParticles(0)
      .linkDirectionalParticleSpeed(0.004)
      .linkDirectionalParticleWidth(1.8)
      .linkDirectionalParticleColor(() => '#8fc9a0')
      .graphData({ nodes: [...SILO_NODES], links: [] })

    graph.controls().autoRotate = false
    graph.controls().enableDamping = true

    /* Frame everything up front — no interaction needed to read */
    setTimeout(() => graph.zoomToFit(800, 30), 600)

    /* Re-render once the serif webfont is loaded (canvas text) */
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        const g = graphRef.current
        if (g) {
          g.nodeThreeObject(makeNodeFactory(selectedRef.current))
          const d = g.graphData()
          g.graphData({ nodes: [...d.nodes], links: [...d.links] })
        }
      })
    }

    graphRef.current = graph

    const onResize = () => {
      const h2 = Math.max(440, Math.min(580, window.innerHeight * 0.72))
      graph.width(el.offsetWidth)
      graph.height(h2)
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      if (graph._destructor) graph._destructor()
      else el.innerHTML = ''
    }
  }, [])

  /* Toggle: brain appears/disappears — silos stay in place (barely move) */
  useEffect(() => {
    const g = graphRef.current
    if (!g) return
    if (connected) {
      g.graphData({ nodes: [...SILO_NODES, BRAIN_NODE], links: [...GRAPH_LINKS] })
      g.linkDirectionalParticles(2)
    } else {
      g.graphData({ nodes: [...SILO_NODES], links: [] })
      g.linkDirectionalParticles(0)
    }
    setTimeout(() => g.zoomToFit(800, 30), 500)
  }, [connected])

  /* Focus a node: brighten it + dim the rest so text doesn't clash */
  useEffect(() => {
    selectedRef.current = selected
    const g = graphRef.current
    if (!g) return
    g.nodeThreeObject(makeNodeFactory(selected))
    const d = g.graphData()
    if (d) g.graphData({ nodes: [...d.nodes], links: [...d.links] })
  }, [selected])

  return (
    <section className="build-section reveal">
      <div className="wrap">
        <div className="section-eyebrow">What I Build</div>
        <h2>Disconnected systems.<br/><em>One intelligent layer.</em></h2>
        <p className="section-lead">
          Whether it is a business, a personal operating system, or both — we connect every
          moving part through one intelligent brain.
        </p>

        <div className="build-toggle">
          <button className={`bt-label before ${!connected ? 'active' : ''}`} onClick={() => setConnected(false)}>Current System</button>
          <button
            className={`bt-switch ${connected ? 'active' : ''}`}
            role="switch" aria-checked={connected} aria-label="Toggle EBN layer"
            onClick={() => setConnected(v => !v)}
          >
            <span className="bt-knob" />
          </button>
          <button className={`bt-label after ${connected ? 'active' : ''}`} onClick={() => setConnected(true)}>With EBN</button>
        </div>
      </div>

      <div className="wrap-wide">
        <div ref={containerRef} className="graph-container" />
        <p className="flow-caption">
          {connected
            ? 'Every system flows through one brain — data moves, decisions happen, nothing falls through.'
            : 'Tap any node to bring it forward. Toggle to see how EBN connects everything.'}
        </p>
      </div>
    </section>
  )
}

export default function App() {
  /* organic reveal on scroll */
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('revealed'))
      return
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target) }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <>
      <CanvasBg />
      <div className="pulse-layer" />

      {/* HERO */}
      <section className="hero">
        <div className="hero-logo">
          <img src="/ebn-logo.png" alt="Engineered By Nature" />
        </div>
        <div className="hero-eyebrow">Integrated AI Systems</div>
        <h1>
          Systems that<br/><em>think</em> as they grow
        </h1>
        <p className="hero-sub">
          Bespoke AI-powered operational systems — designed from first principles,
          built to last, and engineered to evolve with your business.
        </p>
        <div className="hero-scroll">
          <div className="scroll-line" />
          Scroll
        </div>
      </section>

      <div className="divider" />

      {/* PAIN POINTS */}
      <section className="pain-section reveal">
        <div className="wrap">
          <div className="section-eyebrow">Where Businesses Bleed Time</div>
          <h2>Seven friction points<br/><em>holding your operation back</em></h2>
          <p className="section-lead">
            Most businesses run on systems designed for a different era. The cost is measured in
            hours, missed opportunities, and decisions made in the dark.
          </p>
        </div>
        <div className="wrap-wide">
          <div className="pain-grid">
            {pains.map(p => (
              <div key={p.n} className="pain-card">
                <div className="pain-num">{p.n}</div>
                <div className="pain-title">{p.title}</div>
                <div className="pain-desc">{p.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section className="solution-section reveal">
        <div className="wrap">
          <div className="section-eyebrow">The EBN Approach</div>
          <h2>One coherent system.<br/><em>Every problem addressed.</em></h2>
          <div className="solution-body">
            <p>
              We design <em>bespoke operational intelligence</em> — not off-the-shelf software patched together,
              but systems architected around the specific logic of your business. <strong>Every workflow mapped.
              Every handoff automated. Every decision backed by live data.</strong>
            </p>
            <br />
            <p>
              The result is an operation that surfaces problems before they become crises, moves information
              without human relay, and scales without adding administrative overhead. <strong>Your team stops
              managing the system and starts doing the work that actually matters.</strong>
            </p>
            <br />
            <p>
              This is not a subscription tool. It is <em>infrastructure</em> — engineered with the same rigour
              applied to physical systems, and the adaptive intelligence of the natural world.
            </p>
          </div>
        </div>
      </section>

      <BuildSection />

      <div className="divider" />

      {/* APPROACH */}
      <section className="approach-section reveal">
        <div className="wrap">
          <div className="section-eyebrow">How We Work</div>
          <h2>A clear process.<br/><em>No surprises.</em></h2>
        </div>
        <div className="wrap-wide">
          <div className="approach-grid">
            {[
              { n:'01', title:'Discovery', desc:'We map your current operation in full. Workflows, friction points, data flows, and decision logic. Everything on the table before anything is designed.' },
              { n:'02', title:'Architecture', desc:'A complete system design — data model, automation logic, AI integration, and interface. You see and approve the blueprint before any build begins.' },
              { n:'03', title:'Build', desc:'Phased delivery with working systems at each milestone. You use it before it is finished. Feedback shapes every iteration.' },
              { n:'04', title:'Handoff', desc:'Full documentation, training, and 30 days of included support. The system is yours — built so that any competent developer can maintain it.' },
            ].map(a => (
              <div key={a.n} className="approach-card">
                <div className="approach-line" />
                <div className="approach-step">{a.n}</div>
                <div className="approach-title">{a.title}</div>
                <div className="approach-desc">{a.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHO I AM */}
      <section className="who-section reveal">
        <div className="wrap">
          <div className="section-eyebrow">Who Builds This</div>
          <h2>Engineering background.<br/><em>Systems instinct.</em></h2>
        </div>
        <div className="who-grid">
          <div className="who-portrait">
            <div className="portrait-accent" />
            <div className="portrait-frame">
              <img src="/nicris-portrait.jpg" alt="Nicolas Criticos" />
            </div>
          </div>
          <div className="who-text">
            <div className="who-name">Nicolas Criticos</div>
            <div className="who-title">Integrated AI Systems Architect</div>
            <p className="who-bio">
              Qualified electrical engineer with a background spanning systems design,
              large-scale operations management, and full-stack AI development.
            </p>
            <p className="who-bio">
              <strong>The rare combination of engineering rigour, operational experience, and AI fluency</strong> produces
              systems that are not only technically sound — but that actually fit the way a real business runs.
            </p>
            <p className="who-bio">
              Every system I propose is one I have built a version of. The approach is methodical, the
              communication is direct, and the standard is production-grade.
            </p>
            <div className="who-tags">
              <span className="who-tag">BEng Electrical Engineering</span>
              <span className="who-tag">AI Architecture</span>
              <span className="who-tag">Operations Management</span>
              <span className="who-tag">Sustainable Design</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section reveal">
        <div className="wrap" style={{position:'relative', zIndex:1}}>
          <div className="section-eyebrow">Next Step</div>
          <h2>Forty-five minutes.<br/><em>Total clarity.</em></h2>
          <p className="section-lead">
            One conversation is enough to know whether we are the right fit and what your
            system could look like. No obligation, no pitch deck.
          </p>
          <a href={MAIL} className="btn-primary">
            Book a Call <span className="btn-arrow">→</span>
          </a>
          <p className="cta-email">
            Or reach out directly at{' '}
            <a href="mailto:nicolas.criticos98@gmail.com">nicolas.criticos98@gmail.com</a>
          </p>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-inner">
          <div className="footer-left">© 2026 Engineered By Nature · Nicolas Criticos</div>
          <div className="footer-right">Precision · Intelligence · Nature</div>
        </div>
      </footer>
    </>
  )
}
