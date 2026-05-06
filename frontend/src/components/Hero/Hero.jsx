import { Link } from 'react-router-dom';
import './Hero.css';

const STATS = [
  { value: '1,00,000+', label: 'Children Missing Annually in India', icon: '◉' },
  { value: '99.38%',    label: 'dlib ResNet Accuracy (LFW Benchmark)', icon: '◎' },
  { value: '< 3 sec',   label: 'From Detection to WhatsApp Alert', icon: '◈' },
  { value: '24 / 7',    label: 'Continuous AI Surveillance', icon: '◇' },
];

const STEPS = [
  { id: '01', icon: '⬡', title: 'REGISTER',  desc: 'Upload photo, Aadhaar, and contact via the web portal.' },
  { id: '02', icon: '⬡', title: 'ENCODE',    desc: 'dlib ResNet converts every face into a 128-D embedding vector.' },
  { id: '03', icon: '⬡', title: 'DETECT',    desc: 'Webcam feed scanned frame by frame against all encodings.' },
  { id: '04', icon: '⬡', title: 'ALERT',     desc: 'WhatsApp sent instantly with name, location, and timestamp.' },
];

const TECH = [
  { name: 'dlib ResNet',  role: 'Face Recognition',  color: '#00D4FF' },
  { name: 'OpenCV',       role: 'Video Processing',  color: '#3B82F6' },
  { name: 'React.js',     role: 'Web Portal',        color: '#06B6D4' },
  { name: 'Node.js',      role: 'REST API',          color: '#00E5A0' },
  { name: 'MongoDB',      role: 'Database',          color: '#FFB800' },
  { name: 'Python 3.10',  role: 'AI Engine',         color: '#3B82F6' },
  { name: 'Streamlit',    role: 'Surveillance UI',   color: '#FF3B5C' },
  { name: 'UltraMsg',     role: 'WhatsApp Alerts',   color: '#00E5A0' },
];

export default function Hero() {
  return (
    <div className="hero">

      {/* ── Banner ── */}
      <section className="hero__banner">
        <div className="hero__corner hero__corner--tl" />
        <div className="hero__corner hero__corner--tr" />
        <div className="hero__corner hero__corner--bl" />
        <div className="hero__corner hero__corner--br" />
        <div className="hero__scan" />

        <div className="container hero__content">
          <div className="tag fade-up">
            <span className="hero__tag-blink" />
            SYSTEM ACTIVE — AI SURVEILLANCE RUNNING
          </div>

          <h1 className="hero__title fade-up" style={{ animationDelay: '0.1s' }}>
            LOCATE THE<br />
            <span className="hero__title-cyan">MISSING.</span><br />
            <span className="hero__title-outline">IN REAL TIME.</span>
          </h1>

          <p className="hero__desc fade-up" style={{ animationDelay: '0.2s' }}>
            FaceTrace uses deep learning facial recognition to detect missing persons
            through surveillance, log their location, and alert families via WhatsApp
            — fully automated, under 3 seconds.
          </p>

          <div className="hero__actions fade-up" style={{ animationDelay: '0.3s' }}>
            <Link to="/report" className="btn btn-primary hero__cta-btn">
              ＋ REGISTER CASE
            </Link>
            <Link to="/dashboard" className="btn btn-outline">
              VIEW DASHBOARD
            </Link>
            <a href="http://localhost:8501" target="_blank" rel="noreferrer" className="hero__live-link">
              <span className="hero__live-pulse" />
              LAUNCH SURVEILLANCE
            </a>
          </div>
        </div>

        {/* Stats bar */}
        <div className="hero__stats">
          {STATS.map(({ value, label, icon }) => (
            <div key={value} className="hero__stat">
              <div className="hero__stat-icon">{icon}</div>
              <div className="hero__stat-value">{value}</div>
              <div className="hero__stat-label">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="hero__how">
        <div className="container">
          <div className="hero__section-head">
            <span className="tag">PIPELINE</span>
            <h2 className="section-title" style={{ marginTop: 12 }}>HOW IT WORKS</h2>
            <p className="section-subtitle">Four automated steps — zero manual intervention</p>
          </div>

          <div className="hero__steps">
            {STEPS.map(({ id, icon, title, desc }, i) => (
              <div key={id} className="hero__step fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="hero__step-id">{id}</div>
                <div className="hero__step-icon">{icon}</div>
                <div className="hero__step-title">{title}</div>
                <div className="hero__step-desc">{desc}</div>
                {i < STEPS.length - 1 && <div className="hero__step-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section className="hero__tech">
        <div className="container">
          <div className="hero__section-head">
            <span className="tag">TECHNOLOGY</span>
            <h2 className="section-title" style={{ marginTop: 12 }}>BUILT WITH</h2>
          </div>
          <div className="hero__tech-grid">
            {TECH.map(({ name, role, color }) => (
              <div key={name} className="hero__tech-card card">
                <div className="hero__tech-led" style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
                <div>
                  <div className="hero__tech-name">{name}</div>
                  <div className="hero__tech-role">{role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="hero__cta-section">
        <div className="container hero__cta-inner">
          <div className="hero__cta-grid-line" />
          <span className="tag">GET STARTED</span>
          <h2 className="hero__cta-title">READY TO DEPLOY?</h2>
          <p className="hero__cta-sub">Register a missing person and have the AI surveillance system running in minutes.</p>
          <Link to="/report" className="btn btn-primary hero__cta-btn" style={{ marginTop: 8 }}>
            ＋ REGISTER MISSING PERSON
          </Link>
        </div>
      </section>
    </div>
  );
}
