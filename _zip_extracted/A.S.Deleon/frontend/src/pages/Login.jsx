import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function Login() {
    const navigate           = useNavigate()
    const [form, setForm]    = useState({ username: '', password: '' })
    const [error, setError]  = useState('')
    const [loading, setLoading] = useState(false)

    function handleChange(e) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')

        if (!form.username.trim()) return setError('Enter your username.')
        if (!form.password)        return setError('Enter your password.')

        setLoading(true)
        try {
            const res  = await fetch('/api/auth/login', {
                method:      'POST',
                credentials: 'include',
                headers:     { 'Content-Type': 'application/json' },
                body:        JSON.stringify({ username: form.username.trim(), password: form.password })
            })
            const data = await res.json().catch(() => ({}))

            if (!res.ok || !data.success) {
                setError(data.message || 'Login failed. Please try again.')
                return
            }

            // Redirect by role
            if (data.user.role === 'owner') {
                navigate('/owner/attendance')
            } else {
                navigate('/employee/qr')
            }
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
                <h1 style={styles.title}>Log in</h1>
                <p style={styles.sub}>A.S. De Leon Glass and Aluminum</p>

                {error && <p style={styles.alert}>{error}</p>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <label style={styles.label} htmlFor="username">Username</label>
                    <input
                        id="username"
                        name="username"
                        style={styles.input}
                        value={form.username}
                        onChange={handleChange}
                        autoComplete="username"
                        autoFocus
                    />

                    <label style={styles.label} htmlFor="password">Password</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        style={styles.input}
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="current-password"
                    />

                    <button type="submit" style={styles.btn} disabled={loading}>
                        {loading ? 'Logging in…' : 'Log in'}
                    </button>
                </form>

                <p style={styles.footer}>
                    No account?{' '}
                    <Link to="/signup" style={styles.link}>Create one</Link>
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
        marginBottom: 4
    },
    sub: {
        fontSize: 13,
        color: '#8692a8',
        marginBottom: 24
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
    form: {
        textAlign: 'left'
    },
    label: {
        display: 'block',
        fontSize: 13,
        fontWeight: 600,
        color: '#44506b',
        marginBottom: 5,
        marginTop: 14
    },
    input: {
        width: '100%',
        padding: '11px 13px',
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
        marginTop: 24,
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
