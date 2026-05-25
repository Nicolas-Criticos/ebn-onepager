import { useEffect, useRef } from 'react'

const MAIL = 'mailto:nicolas.criticos98@gmail.com?subject=Book a Call — EBN'

function CanvasBg() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let animId
    let nodes = [], roots = [], pulses = []
    let W, H

    const GREEN  = 'rgba(26,61,43,'
    const COPPER = 'rgba(184,115,51,'

    function resize() {
      W = canvas.width  = window.innerWidth
      H = canvas.height = window.innerHeight
      roots = []; nodes = []; pulses = []
      initRoots(); initNodes()
    }

    function addRoot(x, y, angle, depth, length) {
      if (depth > 5 || length < 12) return
      const endX = x + Math.cos(angle) * length
      const endY = y + Math.sin(angle) * length
      roots.push({ x1:x, y1:y, x2:endX, y2:endY, depth, opacity: 0.12 - depth*0.018 })
      if (Math.random() < 0.7) addRoot(endX, endY, angle + (Math.random()-0.5)*1.1, depth+1, length*(0.55+Math.random()*0.2))
      if (Math.random() < 0.45) addRoot(endX, endY, angle - (Math.random()-0.5)*1.1, depth+1, length*(0.45+Math.random()*0.2))
    }

    function initRoots() {
      const count = Math.floor(W / 280)
      for (let i = 0; i < count; i++) {
        const x = (Math.random()*0.85+0.075)*W
        const y = H*(0.6+Math.random()*0.45)
        addRoot(x, y, -Math.PI/2+(Math.random()-0.5)*0.8, 0, 120+Math.random()*80)
      }
    }

    function initNodes() {
      const count = Math.floor((W*H)/35000)
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random()*W, y: Math.random()*H,
          vx: (Math.random()-0.5)*0.15, vy: (Math.random()-0.5)*0.15,
          r: 1.2+Math.random()*1.2,
          opacity: 0.08+Math.random()*0.12,
          phase: Math.random()*Math.PI*2,
        })
      }
    }

    function spawnPulse() {
      if (nodes.length < 2) return
      const a = nodes[Math.floor(Math.random()*nodes.length)]
      const b = nodes[Math.floor(Math.random()*nodes.length)]
      const dist = Math.hypot(a.x-b.x, a.y-b.y)
      if (dist < 60 || dist > 280) return
      pulses.push({ ax:a.x, ay:a.y, bx:b.x, by:b.y, t:0, life:0.6+Math.random()*0.8, copper:Math.random()<0.25 })
    }

    function draw() {
      ctx.clearRect(0, 0, W, H)

      roots.forEach(r => {
        ctx.beginPath(); ctx.moveTo(r.x1, r.y1); ctx.lineTo(r.x2, r.y2)
        ctx.strokeStyle = GREEN + r.opacity + ')'
        ctx.lineWidth = Math.max(0.3, 1.2-r.depth*0.18)
        ctx.stroke()
      })

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        a.x += a.vx; a.y += a.vy
        if (a.x<0||a.x>W) a.vx*=-1
        if (a.y<0||a.y>H) a.vy*=-1
        a.phase += 0.012
        const osc = Math.sin(a.phase)*0.5+0.5
        for (let j = i+1; j < nodes.length; j++) {
          const b = nodes[j]
          const dist = Math.hypot(a.x-b.x, a.y-b.y)
          if (dist < 140) {
            const alpha = (1-dist/140)*0.07*osc
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = GREEN + alpha + ')'
            ctx.lineWidth = 0.4; ctx.stroke()
          }
        }
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI*2)
        ctx.fillStyle = GREEN + (a.opacity*(0.6+osc*0.4)) + ')'
        ctx.fill()
      }

      if (Math.random() < 0.04) spawnPulse()
      pulses = pulses.filter(p => {
        p.t += 0.016
        if (p.t >= p.life) return false
        const progress = p.t / p.life
        const alpha = Math.sin(progress*Math.PI)*0.45
        const px = p.ax + (p.bx-p.ax)*progress
        const py = p.ay + (p.by-p.ay)*progress
        const col = p.copper ? COPPER : GREEN
        ctx.beginPath(); ctx.moveTo(p.ax, p.ay); ctx.lineTo(p.bx, p.by)
        ctx.strokeStyle = col+(alpha*0.25)+')'; ctx.lineWidth=0.5; ctx.stroke()
        ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI*2)
        ctx.fillStyle = col+alpha+')'; ctx.fill()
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

const services = [
  { n:'01', title:'Distribution Intelligence', desc:'End-to-end automation for distribution businesses. Order intake, inventory allocation, route optimisation, driver notifications, auto-invoicing, and CRM sync — all connected, all real-time.', tags:['Order Management','Route Logic','Auto-Invoice','WhatsApp Alerts'] },
  { n:'02', title:'Made-to-Order Systems', desc:'From quote to delivery, fully tracked. Spec capture, job scheduling, supplier ordering, progress tracking, client updates, and final invoice — no manual handoffs, no dropped balls.', tags:['Job Scheduling','Supplier Automation','Client Comms','Progress Tracking'] },
  { n:'03', title:'Operations Dashboards', desc:'Custom dashboards that surface what matters. KPIs, team status, pipeline health, and anomaly alerts — built for the way your business actually works.', tags:['Real-Time Data','Custom KPIs','Alerts','Mobile-Ready'] },
  { n:'04', title:'AI Agents & Automation', desc:'Custom AI agents that read, decide, and act on your behalf. Lead qualification, support triage, document generation, scheduling — trained on your business logic.', tags:['Custom LLM Agents','n8n Workflows','Telegram / WhatsApp','Email Automation'] },
  { n:'05', title:'Data Architecture', desc:'Database design that grows with your business. Structured schemas, row-level security, relational integrity, and query optimisation — your data becomes an asset, not a liability.', tags:['Supabase / PostgreSQL','Schema Design','API Layer','Data Integrity'] },
  { n:'06', title:'System Integration', desc:'Connect the tools you already use. WhatsApp Business, Stripe, accounting software, logistics platforms — turn isolated tools into a single coherent operating layer.', tags:['API Integration','Stripe / Payments','WhatsApp Business','Webhooks'] },
]

const portfolio = [
  { icon:'📊', title:'myLifeTracker', desc:'Full-stack operations dashboard with daily check-ins, project tracking, habit monitoring, and AI-synthesised weekly reviews. React + Supabase + AI agents.' },
  { icon:'🌿', title:'Olive Rehab Tracker', desc:'Per-block agricultural rehabilitation tracker across 16,000 trees. Logs interventions, tracks progress milestones, surfaces anomalies. Built for a working farm.' },
  { icon:'🤝', title:'Samsara Community App', desc:'Community platform with project marketplace, contributor profiles, task management, and Gantt scheduling. PostgreSQL + React with real-time data.' },
  { icon:'🧾', title:'Smart Invoice System', desc:'Dual-brand invoice engine with voice-driven generation, automatic PDF creation, email delivery, and Supabase persistence. Conversational interface.' },
  { icon:'🤖', title:'AI Operations Agent', desc:'Personal AI infrastructure managing workflows, reminders, research, memory synthesis, and cross-system orchestration — running 24/7 via Telegram.' },
  { icon:'⚡', title:'n8n Automation Stack', desc:'Multi-workflow automation layer handling WhatsApp, email routing, invoice triggers, and database sync. Modular, maintainable, and production-hardened.' },
]

export default function App() {
  return (
    <>
      <CanvasBg />
      <div className="pulse-layer" />

      {/* NAV */}
      <nav>
        <div className="nav-inner">
          <div className="nav-logo">
            <img src="/ebn-logo.jpg" alt="EBN" />
            <span className="nav-brand">Engineered By Nature</span>
          </div>
          <a href={MAIL} className="nav-cta">Book a Call →</a>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-content">
              <div className="hero-eyebrow">Integrated AI Systems Architect</div>
              <h1>Where <em>engineering</em> meets<br/>intelligent design</h1>
              <p className="hero-sub">
                I design and build AI-powered operational systems for businesses that need to move faster,
                make fewer errors, and scale without chaos. Precision engineering. Organic intelligence.
                Systems that actually last.
              </p>
              <div className="hero-actions">
                <a href={MAIL} className="btn-primary">Book a Call →</a>
                <a href="#what-i-build" className="btn-ghost">See what I build</a>
              </div>
            </div>
            <div className="portrait-card">
              <div className="portrait-frame">
                <img src="/nicris-portrait.jpg" alt="Nicolas Criticos" />
              </div>
              <div className="portrait-badge">
                <div className="badge-num">5+</div>
                <div className="badge-label">Live Production Systems</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Signal strip */}
      <div className="wrap">
        <div className="signal-strip">
          <div className="signal-inner">
            {['AI Automation','Workflow Engineering','System Architecture','Database Design','Distribution Systems','Operations Intelligence','Custom AI Agents','Process Automation'].map(s => (
              <div key={s} className="signal-item"><span className="signal-dot" />{s}</div>
            ))}
          </div>
        </div>
      </div>

      {/* ABOUT */}
      <section id="about">
        <div className="wrap">
          <div className="about-grid">
            <div className="about-text">
              <div className="section-eyebrow">Who I Am</div>
              <h2>Engineer. Builder.<br/><em>Systems thinker.</em></h2>
              <p>I'm Nicolas — a qualified electrical engineer with a background that spans systems design, operations management, retreat facilitation, and building production AI applications. That combination is rare, and it changes how I approach problems.</p>
              <p><strong>Most developers build software. I build operational intelligence.</strong> Systems that understand your business logic, automate the repetitive, and give you clarity on what's actually happening inside your operation.</p>
              <p>I've managed large-scale agricultural operations, built full-stack web apps, designed database schemas for complex workflows, and deployed AI agents that replace hours of manual work with a single message.</p>
            </div>
            <div className="credentials">
              {[
                { icon:'⚡', title:'BEng Electrical Engineering', detail:'University of the Witwatersrand — Systems, signals, and control theory. Precision thinking is foundational.' },
                { icon:'🌿', title:'Operations Management', detail:'Managed a 16,000-tree agricultural operation — scheduling, procurement, logistics, and team coordination under pressure.' },
                { icon:'🤖', title:'AI Systems Architecture', detail:'Built and deployed production AI agents, n8n automation workflows, Supabase data layers, and React interfaces.' },
                { icon:'🏗️', title:'Earthship & Sustainable Design', detail:'Biotonomy sustainable design certification — understanding systems at the intersection of nature and built environments.' },
              ].map(c => (
                <div key={c.title} className="cred-item">
                  <div className="cred-icon">{c.icon}</div>
                  <div>
                    <div className="cred-title">{c.title}</div>
                    <div className="cred-detail">{c.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="what-i-build">
        <div className="services-bg">
          <div className="wrap">
            <div className="section-eyebrow">What I Build</div>
            <h2>Intelligent systems for<br/><em>real operations</em></h2>
            <p className="section-lead">Not proof-of-concepts. Not demos. Production systems that your team uses daily to run the business better.</p>
            <div className="services-grid">
              {services.map(s => (
                <div key={s.n} className="service-card">
                  <div className="service-num">{s.n}</div>
                  <div className="service-title">{s.title}</div>
                  <div className="service-desc">{s.desc}</div>
                  <div className="service-tags">{s.tags.map(t => <span key={t} className="tag">{t}</span>)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process">
        <div className="wrap">
          <div className="section-eyebrow">How It Works</div>
          <h2>A clear process.<br/><em>No surprises.</em></h2>
          <p className="section-lead">Every engagement follows the same rigorous methodology. You always know where we are and what's coming next.</p>
          <div className="process-grid">
            {[
              { n:'1', title:'Discovery', desc:'We map your current workflows, identify friction points, and define what success looks like. I come prepared.' },
              { n:'2', title:'Architecture', desc:'I design the full system — data model, automation flows, AI touchpoints, integrations. You approve before a single line is written.' },
              { n:'3', title:'Build', desc:'Phased delivery with working components at each milestone. You see progress constantly — no black box development.' },
              { n:'4', title:'Handoff & Support', desc:'Full documentation, staff training, and 30 days of included support. Ongoing partnership available for growing systems.' },
            ].map(s => (
              <div key={s.n} className="process-step">
                <div className="step-circle">{s.n}</div>
                <div className="step-title">{s.title}</div>
                <div className="step-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PORTFOLIO */}
      <section id="built">
        <div className="wrap">
          <div className="section-eyebrow">Built & Proven</div>
          <h2>Live production<br/><em>systems</em></h2>
          <p className="section-lead">Every system I pitch, I've already built a version of. These run daily.</p>
          <div className="portfolio-grid">
            {portfolio.map(p => (
              <div key={p.title} className="portfolio-item">
                <div className="portfolio-icon">{p.icon}</div>
                <div className="portfolio-title">{p.title}</div>
                <div className="portfolio-desc">{p.desc}</div>
                <span className="portfolio-live">Live System</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section>
        <div className="wrap">
          <div className="philosophy">
            <p className="philosophy-quote">
              "The best systems disappear into the work. You stop thinking about the tool
              and start thinking about the result. That's what I build."
            </p>
            <div className="philosophy-attr">Nicolas Criticos — Engineered By Nature</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="wrap">
          <div className="section-eyebrow">Let's Work Together</div>
          <h2>Ready to build something<br/><em>that lasts?</em></h2>
          <p className="section-lead">
            A 45-minute discovery call is all it takes to know whether we're a fit.
            No pressure, no pitch deck — just an honest conversation about your operation and what's possible.
          </p>
          <a href={MAIL} className="btn-primary" style={{fontSize:'14px', padding:'18px 48px'}}>Book a Call →</a>
          <p className="cta-email">Or email directly: <a href="mailto:nicolas.criticos98@gmail.com">nicolas.criticos98@gmail.com</a></p>
        </div>
      </section>

      {/* FOOTER */}
      <footer>
        <div className="footer-inner">
          <div className="footer-left">© 2026 Engineered By Nature · Nicolas Criticos</div>
          <div className="footer-right">Precision. Intelligence. Nature.</div>
        </div>
      </footer>
    </>
  )
}
