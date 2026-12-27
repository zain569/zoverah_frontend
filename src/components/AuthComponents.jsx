import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import '../styles/AuthComponents.css'

export function AuthLayout({ children, illustration }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.main
      className="auth-shell"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.2, 0.7, 0.2, 1] }}
    >
      <section className="brand-panel" aria-label="ZEVORAH fragrance">
        <div className="brand-panel__texture" />
        <Link className="brand-lockup" to="/login" aria-label="ZEVORAH home">
          <span className="brand-mark" aria-hidden="true">Z</span>
          <span className="brand-name">ZEVORAH</span>
        </Link>
        <div className="brand-copy">
          <span className="brand-kicker">The art of presence</span>
          <p>A Scent That<br />Speaks You.</p>
        </div>
        <AuthIllustration kind={illustration} />
        <div className="brand-caption">
          <span className="brand-caption__rule" />
          <span>COMPOSED TO BE REMEMBERED</span>
        </div>
        <div className="brand-panel__ornament brand-panel__ornament--one" />
        <div className="brand-panel__ornament brand-panel__ornament--two" />
      </section>
      <section className="form-panel">
        <div className="form-panel__inner">
          <div className="mobile-brand">
            <span className="brand-mark" aria-hidden="true">Z</span>
            <span className="brand-name">ZEVORAH</span>
          </div>
          {children}
          <p className="form-panel__footer">
            <span>© {new Date().getFullYear()} ZEVORAH</span>
            <span className="footer-divider" />
            <span>CRAFTED WITH INTENTION</span>
          </p>
        </div>
      </section>
    </motion.main>
  )
}

export function AuthCard({ eyebrow, title, description, children, compact = false, className = '' }) {
  const reduceMotion = useReducedMotion()
  return (
    <motion.div
      className={`auth-card${compact ? ' auth-card--compact' : ''} ${className}`}
      initial={reduceMotion ? false : { opacity: 0, y: 15, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : 0.08 }}
    >
      <div className="card-heading">
        <span className="card-eyebrow"><span />{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </motion.div>
  )
}

export function AuthInput({
  label,
  name,
  type = 'text',
  className = '',
  ...inputProps
}) {
  const id = inputProps.id || name
  return (
    <label className={`auth-field ${className}`} htmlFor={id}>
      <span className="auth-field__label">{label}</span>
      <input id={id} name={name} type={type} className="auth-input" {...inputProps} />
    </label>
  )
}

export function PasswordInput({ label, name, ...inputProps }) {
  const [visible, setVisible] = useState(false)
  const id = inputProps.id || name
  return (
    <label className="auth-field" htmlFor={id}>
      <span className="auth-field__label">{label}</span>
      <span className="password-field">
        <input
          id={id}
          name={name}
          type={visible ? 'text' : 'password'}
          className="auth-input"
          {...inputProps}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={visible}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
          <span>{visible ? 'Hide' : 'Show'}</span>
        </button>
      </span>
    </label>
  )
}

export function AuthButton({
  children,
  loading = false,
  disabled = false,
  type = 'button',
  variant = 'gold',
  ...buttonProps
}) {
  return (
    <motion.button
      type={type}
      className={`auth-button auth-button--${variant}`}
      disabled={disabled || loading}
      aria-busy={loading}
      whileHover={disabled || loading ? undefined : { y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.16 }}
      {...buttonProps}
    >
      {loading && <span className="button-spinner" aria-hidden="true" />}
      <span>{loading ? 'Please wait…' : children}</span>
      {!loading && <span className="button-arrow" aria-hidden="true">→</span>}
    </motion.button>
  )
}

export function SocialLoginButton({ children = 'Continue with Google', onClick }) {
  if (!onClick) return null
  return (
    <motion.button
      type="button"
      className="social-login-button"
      onClick={onClick}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.99 }}
    >
      <span className="social-login-button__g" aria-hidden="true">G</span>
      {children}
    </motion.button>
  )
}

export function OTPInput({ value, onChange, disabled = false }) {
  const refs = useRef([])
  const digits = Array.isArray(value) ? value : Array.from({ length: 6 }, (_, index) => value[index] || '')

  function focus(index) {
    refs.current[Math.min(5, Math.max(0, index))]?.focus()
  }

  function setDigits(next) {
    onChange(next.slice(0, 6).map((digit) => digit.replace(/\D/g, '').slice(-1)))
  }

  function handleChange(index, input) {
    const entered = input.replace(/\D/g, '')
    if (entered.length > 1) {
      const pasted = entered.slice(0, 6).split('')
      setDigits([...pasted, ...Array(6 - pasted.length).fill('')])
      focus(Math.min(pasted.length, 5))
      return
    }

    const next = digits.slice()
    next[index] = entered
    setDigits(next)
    if (entered && index < 5) focus(index + 1)
  }

  function handleKeyDown(index, event) {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        const next = digits.slice()
        next[index] = ''
        setDigits(next)
      } else if (index > 0) {
        focus(index - 1)
      }
    } else if (event.key === 'ArrowLeft') {
      focus(index - 1)
    } else if (event.key === 'ArrowRight') {
      focus(index + 1)
    }
  }

  function handlePaste(event) {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted) {
      event.preventDefault()
      const next = pasted.split('')
      setDigits([...next, ...Array(6 - next.length).fill('')])
      focus(Math.min(next.length, 5))
    }
  }

  return (
    <div className="otp-inputs" role="group" aria-label="Six-digit verification code">
      {digits.map((digit, index) => (
        <motion.input
          key={index}
          ref={(element) => { refs.current[index] = element }}
          className={`otp-input${digit ? ' otp-input--filled' : ''}`}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          pattern="[0-9]*"
          maxLength={index === 0 ? 6 : 1}
          aria-label={`Digit ${index + 1}`}
          value={digit}
          disabled={disabled}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, delay: index * 0.035 }}
        />
      ))}
    </div>
  )
}

export function PasswordStrength({ password }) {
  const checks = [
    password.length >= 12,
    /[A-Z]/.test(password) && /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ]
  const score = checks.filter(Boolean).length
  const labels = ['Add a password', 'Needs work', 'Fair', 'Good', 'Strong']
  return (
    <div className="password-strength" aria-live="polite">
      <div className="password-strength__top">
        <span>Password strength</span>
        <span className={`strength-label strength-label--${score}`}>{labels[score]}</span>
      </div>
      <div className="strength-track" aria-label={`Password strength: ${labels[score]}`}>
        {checks.map((_, index) => (
          <span
            key={index}
            className={index < score ? `strength-segment strength-segment--${score}` : 'strength-segment'}
          />
        ))}
      </div>
      <span className="password-strength__hint">Use 12+ characters for a stronger password.</span>
    </div>
  )
}

export function AuthNotice({ children, tone = 'error' }) {
  return (
    <div className={`auth-notice auth-notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className="auth-notice__icon" aria-hidden="true">
        {tone === 'error' ? '!' : '✓'}
      </span>
      <p>{children}</p>
    </div>
  )
}

export function AuthPageLink({ children, to, leading = false }) {
  return (
    <Link
      className={`text-button auth-page-link${leading ? ' text-button--leading' : ''}`}
      to={to}
    >
      {leading && <span aria-hidden="true">←</span>}
      {children}
    </Link>
  )
}

export function AuthIllustration({ kind }) {
  const reduceMotion = useReducedMotion()
  const drift = reduceMotion ? {} : { y: [0, -7, 0] }
  const driftTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
  return (
    <div className={`illustration illustration--${kind}`}>
      <div className="illustration__halo" />
      {!reduceMotion && <motion.div className="gold-ring gold-ring--outer" animate={{ rotate: 360 }} transition={{ duration: 48, repeat: Infinity, ease: 'linear' }} />}
      {!reduceMotion && <motion.div className="gold-ring gold-ring--inner" animate={{ rotate: -360 }} transition={{ duration: 62, repeat: Infinity, ease: 'linear' }} />}
      <motion.div className="illustration__art" animate={drift} transition={driftTransition}>
        {kind === 'perfume' && <PerfumeDrawing />}
        {kind === 'envelope' && <EnvelopeDrawing />}
        {kind === 'shield' && <ShieldDrawing />}
        {kind === 'lock' && <LockDrawing />}
      </motion.div>
      <span className="floating-spark floating-spark--one" />
      <span className="floating-spark floating-spark--two" />
      <span className="floating-spark floating-spark--three" />
    </div>
  )
}

function PerfumeDrawing() {
  return (
    <svg className="perfume-art" viewBox="0 0 480 520" role="img" aria-label="Sculptural ZEVORAH perfume bottle">
      <defs>
        <linearGradient id="glass" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fffdf7" stopOpacity=".96" />
          <stop offset=".25" stopColor="#ead8bd" stopOpacity=".52" />
          <stop offset=".5" stopColor="#fff9ee" stopOpacity=".88" />
          <stop offset=".78" stopColor="#c09a65" stopOpacity=".45" />
          <stop offset="1" stopColor="#fffaf0" stopOpacity=".92" />
        </linearGradient>
        <linearGradient id="liquid" x1="0" x2="0.9" y1="0" y2="1">
          <stop offset="0" stopColor="#c88a45" stopOpacity=".66" />
          <stop offset=".5" stopColor="#e9b766" stopOpacity=".82" />
          <stop offset="1" stopColor="#98632f" stopOpacity=".7" />
        </linearGradient>
        <linearGradient id="gold" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#f4d294" />
          <stop offset=".46" stopColor="#bd8846" />
          <stop offset="1" stopColor="#f3d9a8" />
        </linearGradient>
        <linearGradient id="cap" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#39251a" />
          <stop offset=".45" stopColor="#68452b" />
          <stop offset="1" stopColor="#261912" />
        </linearGradient>
        <filter id="bottleShadow" x="-30%" y="-30%" width="160%" height="180%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="13" />
          <feOffset dy="16" />
          <feComponentTransfer><feFuncA type="linear" slope=".28" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="246" cy="454" rx="132" ry="22" fill="#80603f" opacity=".18" />
      <ellipse cx="246" cy="448" rx="91" ry="12" fill="#fff4dd" opacity=".65" />
      <g filter="url(#bottleShadow)">
        <path d="M197 117h100v76H197z" fill="url(#cap)" stroke="#d7b16e" strokeWidth="2" />
        <path d="M207 126h80v4h-80z" fill="#d2a55f" opacity=".8" />
        <path d="M216 109h62v13h-62z" fill="url(#gold)" />
        <path d="M176 186c0-16 13-29 29-29h83c16 0 29 13 29 29v34c35 14 56 41 56 79v108c0 25-20 45-45 45H166c-25 0-45-20-45-45V299c0-38 21-65 55-79z" fill="url(#glass)" stroke="#b48b56" strokeWidth="2.4" />
        <path d="M143 330c39-11 149-11 198 0v77c0 12-10 22-22 22H165c-12 0-22-10-22-22z" fill="url(#liquid)" opacity=".85" />
        <path d="M155 243c21-15 44-21 75-21h41" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8" />
        <path d="M155 264c-9 10-13 22-13 38v91" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".55" />
        <path d="M320 247c14 14 21 31 21 52v127" fill="none" stroke="#825f38" strokeWidth="3" strokeLinecap="round" opacity=".25" />
        <rect x="162" y="291" width="160" height="101" rx="2" fill="#f8efdf" fillOpacity=".87" stroke="url(#gold)" strokeWidth="1.7" />
        <path d="M190 312h103" stroke="#bb8a4c" strokeWidth="1" opacity=".75" />
        <text x="242" y="341" textAnchor="middle" fill="#35251a" fontFamily="Georgia,serif" fontSize="18" letterSpacing="4">ZEVORAH</text>
        <text x="242" y="360" textAnchor="middle" fill="#906c43" fontFamily="Arial,sans-serif" fontSize="7.5" letterSpacing="2.6">EAU DE PARFUM</text>
        <path d="M199 374h87" stroke="#c49b62" strokeWidth=".8" />
        <circle cx="242" cy="379" r="2" fill="#b18a52" />
      </g>
      <g fill="url(#gold)">
        <path d="M104 175l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" opacity=".78" />
        <path d="M365 220l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" opacity=".68" />
        <circle cx="365" cy="162" r="3" opacity=".8" />
        <circle cx="122" cy="258" r="2.5" opacity=".65" />
      </g>
    </svg>
  )
}

function EnvelopeDrawing() {
  return (
    <svg className="secondary-art" viewBox="0 0 420 340" role="img" aria-label="Envelope with a golden security lock">
      <defs>
        <linearGradient id="paper" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fffdf8" /><stop offset="1" stopColor="#e8d5b9" /></linearGradient>
        <linearGradient id="sealGold" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f3d69e" /><stop offset=".5" stopColor="#c39250" /><stop offset="1" stopColor="#9b6b34" /></linearGradient>
        <filter id="envShadow" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="10" /><feOffset dy="12" /><feComponentTransfer><feFuncA type="linear" slope=".25" /></feComponentTransfer><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <ellipse cx="214" cy="287" rx="136" ry="17" fill="#765737" opacity=".16" />
      <g filter="url(#envShadow)" transform="rotate(-5 210 180)">
        <rect x="80" y="100" width="260" height="166" rx="13" fill="url(#paper)" stroke="#bd9b6c" strokeWidth="2" />
        <path d="M83 112l127 96 127-96M84 258l93-78m151 78-93-78" fill="none" stroke="#c2a277" strokeWidth="2" opacity=".75" />
        <path d="M82 112l128 98 128-98" fill="#f7edde" stroke="#b9986a" strokeWidth="1.5" />
      </g>
      <g transform="translate(263 140)">
        <path d="M15 43V31c0-13 9-22 21-22s21 9 21 22v12" fill="none" stroke="url(#sealGold)" strokeWidth="8" strokeLinecap="round" />
        <rect x="2" y="39" width="68" height="58" rx="11" fill="url(#sealGold)" stroke="#f8e6bf" strokeWidth="2" />
        <circle cx="36" cy="62" r="5" fill="#5b3e23" />
        <path d="M36 67v11" stroke="#5b3e23" strokeWidth="4" strokeLinecap="round" />
      </g>
      <path d="M97 72h26" stroke="#d4aa6b" strokeWidth="1.5" />
      <circle cx="350" cy="105" r="4" fill="#c29452" />
    </svg>
  )
}

function ShieldDrawing() {
  return (
    <svg className="secondary-art" viewBox="0 0 400 380" role="img" aria-label="Golden shield protecting a verification code">
      <defs>
        <linearGradient id="shieldGold" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f7e3b9" /><stop offset=".44" stopColor="#c89954" /><stop offset="1" stopColor="#8e6131" /></linearGradient>
        <linearGradient id="shieldFace" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff9ec" /><stop offset="1" stopColor="#e7d4b8" /></linearGradient>
        <filter id="shieldShadow" x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="12" /><feOffset dy="13" /><feComponentTransfer><feFuncA type="linear" slope=".25" /></feComponentTransfer><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <ellipse cx="203" cy="319" rx="96" ry="14" fill="#765737" opacity=".17" />
      <g filter="url(#shieldShadow)">
        <path d="M200 45l111 42v82c0 71-45 124-111 158-66-34-111-87-111-158V87z" fill="url(#shieldGold)" stroke="#f4dfb7" strokeWidth="3" />
        <path d="M200 62l92 35v71c0 57-34 100-92 133-58-33-92-76-92-133V97z" fill="url(#shieldFace)" stroke="#a97b40" strokeWidth="2" />
        <circle cx="200" cy="158" r="39" fill="#fffaf0" stroke="#d0a462" strokeWidth="2" />
        <path d="M183 158l12 12 23-26" fill="none" stroke="#a87938" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M157 220h86" stroke="#c5a16d" strokeWidth="2" strokeLinecap="round" />
        <path d="M169 234h62" stroke="#d9c6a9" strokeWidth="2" strokeLinecap="round" />
      </g>
      <path d="M73 122l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#d3a15a" opacity=".8" />
      <circle cx="323" cy="232" r="4" fill="#d3a15a" />
    </svg>
  )
}

function LockDrawing() {
  return (
    <svg className="secondary-art" viewBox="0 0 400 360" role="img" aria-label="Golden padlock for password security">
      <defs>
        <linearGradient id="lockGold" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#f5dba9" /><stop offset=".46" stopColor="#c2914c" /><stop offset="1" stopColor="#8b5d2f" /></linearGradient>
        <linearGradient id="lockFace" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#d6ae6e" /><stop offset=".52" stopColor="#a87938" /><stop offset="1" stopColor="#74502b" /></linearGradient>
        <filter id="lockShadow" x="-30%" y="-20%" width="160%" height="150%"><feGaussianBlur in="SourceAlpha" stdDeviation="12" /><feOffset dy="13" /><feComponentTransfer><feFuncA type="linear" slope=".26" /></feComponentTransfer><feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <ellipse cx="203" cy="305" rx="100" ry="15" fill="#765737" opacity=".18" />
      <g filter="url(#lockShadow)">
        <path d="M136 151v-31c0-42 27-70 66-70s66 28 66 70v31h-23v-30c0-29-17-48-43-48s-43 19-43 48v30z" fill="none" stroke="url(#lockGold)" strokeWidth="12" />
        <rect x="101" y="142" width="202" height="150" rx="22" fill="url(#lockFace)" stroke="#f3d59f" strokeWidth="3" />
        <path d="M121 164h162" stroke="#f8e2b9" strokeWidth="2" opacity=".58" />
        <circle cx="202" cy="207" r="16" fill="#f5e4c4" />
        <path d="M202 221v25" stroke="#f5e4c4" strokeWidth="9" strokeLinecap="round" />
        <path d="M146 271h112" stroke="#f2d9ad" strokeWidth="1" opacity=".55" />
      </g>
      <circle cx="91" cy="114" r="4" fill="#d5a35b" />
      <path d="M315 186l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#d5a35b" opacity=".75" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M2 10s2.8-5 8-5 8 5 8 5-2.8 5-8 5-8-5-8-5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="10" cy="10" r="2.1" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 3l14 14M8.2 5.2A8.7 8.7 0 0110 5c5.2 0 8 5 8 5a12 12 0 01-2.1 2.7M5.2 6.1C3.2 7.3 2 10 2 10s2.8 5 8 5a8.6 8.6 0 003.2-.6M8 8a2.8 2.8 0 003.9 3.9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
