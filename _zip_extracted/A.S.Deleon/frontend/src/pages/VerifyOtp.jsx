import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function VerifyOtp() {
    const navigate          = useNavigate()
    const location          = useLocation()
    const email             = location.state?.email || ''

    const [otp, setOtp]         = useState('')
    const [error, setError]     = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (!otp.trim()) return setError('Enter the verification code.')
        if (!email)      return setError('No email found. Please sign up again.')

        setLoading(true)
        try {
            const res  = await fetch('/api/auth/verify-otp', {
                method:      'POST',
                credentials: 'include',
                headers:     { 'Content-Type': 'application/json' },
                body:        JSON.stringify({ email, otp: otp.trim() })
            })
            const data = await res.json().catch(() => ({}))

            if (!res.ok || !data.success) {
                setError(data.message || 'Verification failed. Please try again.')
                return
            }

            setSuccess('Account verified! Redirecting to login…')
            setTimeout(() => navigate('/login'), 1800)
        } catch {
            setError('Cannot reach the server. Please check if the backend is running.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="layout-centered">
            <div style={styles.card}>
                <Link to="/">
                    <img src={logo} alt="A.S. De Leon" style={styles.logo} />
                </Link>
                <h1 style={styles.title}>Verify your email</h1>
                <p style={styles.sub}>
                    A 6-digit code was sent to<br />
                    <strong>{email || 'your email'}</strong>
                </p>

                {error   && <p style={styles.alert}>{error}</p>}
                {success && <p style={styles.ok}>{success}</p>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <label style={styles.label} htmlFor="otp">Verification code</label>
                    <input
                        id="otp"
                        name="otp"
                        style={{ ...styles.input, textAlign: 'center', letterSpacing: 8, fontSize: 22 }}
                        value={otp}
                        onChange={e => setOtp(e.target.value)}
                        maxLength={6}
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        autoFocus
                    />

                    <button type="submit" style={styles.btn} disabled={loading}>
                        {loading ? 'Verifying…' : 'Verify'}
                    </button>
                </form>

                <p style={styles.footer}>
                    Wrong email?{' '}
                    <Link to="/signup" style={styles.link}>Go back</Link>
                </p>
            </div>
        </div>
    )
}

const styles = {
    card: {
        background: '#fff',
        borderRadius: 16,
        boxShadow: '0 8px 32px rgba(20,30,70,0.12)',
        padding: '40px 36px',
        maxWidth: 380,
        width: '100%',
        textAlign: 'center'
    },
    logo: {
        width: 72,
        marginBottom: 16
    },
    title: {
        fontSize: 24,
        fontWeight: 700,
        color: '#162033',
        marginBottom: 8
    },
    sub: {
        fontSize: 13,
        color: '#8692a8',
        marginBottom: 24,
        lineHeight: 1.6
    },
    alert: {
        background: '#fce4e2',
        border: '1px solid #efa9a5',
        color: '#8d1d18',
        fontSize: 13,
        padding: '10px 14px',
        borderRadius: 6,
        marginBottom: 16,
        textAlign: 'left'
    },
    ok: {
        background: '#e3f5e8',
        border: '1px solid #7cc596',
        color: '#1d5e33',
        fontSize: 13,
        padding: '10px 14px',
        borderRadius: 6,
        marginBottom: 16
    },
    form: {
        textAlign: 'left'
    },
    label: {
        display: 'block',
        fontSize: 13,
        fontWeight: 600,
        color: '#44506b',
        marginBottom: 8
    },
    input: {
        width: '100%',
        padding: '14px 13px',
        border: '1.5px solid #d1d9e6',
        borderRadius: 7,
        fontSize: 14,
        color: '#162033',
        outline: 'none',
        boxSizing: 'border-box'
    },
    btn: {
        display: 'block',
        width: '100%',
        marginTop: 20,
        padding: '13px 0',
        background: '#2530c0',
        color: '#fff',
        border: 'none',
        borderRadius: 8,
        fontSize: 15,
        fontWeight: 700,
        cursor: 'pointer'
    },
    footer: {
        marginTop: 20,
        fontSize: 13,
        color: '#8692a8'
    },
    link: {
        color: '#2530c0',
        fontWeight: 600,
        textDecoration: 'none'
    }
}
