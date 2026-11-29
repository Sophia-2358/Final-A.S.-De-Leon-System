import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function Signup() {
    const navigate          = useNavigate()
    const [form, setForm]   = useState({
        full_name:     '',
        username:      '',
        employee_code: '',
        position:      '',
        email:         '',
        password:      '',
        confirm:       ''
    })
    const [error, setError]     = useState('')
    const [loading, setLoading] = useState(false)

    function handleChange(e) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError('')

        if (!form.full_name.trim())     return setError('Enter your full name.')
        if (!form.username.trim())      return setError('Enter a username.')
        if (!form.employee_code.trim()) return setError('Enter your employee ID.')
        if (!form.password)             return setError('Enter a password.')
        if (form.password.length < 8)   return setError('Password must be at least 8 characters.')
        if (form.password !== form.confirm) return setError('Passwords do not match.')

        setLoading(true)
        try {
            const res  = await fetch('/api/auth/signup', {
                method:      'POST',
                credentials: 'include',
                headers:     { 'Content-Type': 'application/json' },
                body:        JSON.stringify({
                    full_name:     form.full_name.trim(),
                    username:      form.username.trim(),
                    employee_code: form.employee_code.trim(),
                    position:      form.position.trim() || undefined,
                    email:         form.email.trim()    || undefined,
                    password:      form.password
                })
            })
            const data = await res.json().catch(() => ({}))

            if (!res.ok || !data.success) {
                setError(data.message || 'Sign-up failed. Please try again.')
                return
            }

            // If email was provided, an OTP was sent — go to verify page
            if (form.email.trim()) {
                navigate('/verify-otp', { state: { email: form.email.trim() } })
            } else {
                navigate('/login', { state: { message: 'Account created. You can now log in.' } })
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
                <h1 style={styles.title}>Create account</h1>
                <p style={styles.sub}>A.S. De Leon Glass and Aluminum</p>

                {error && <p style={styles.alert}>{error}</p>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <label style={styles.label} htmlFor="full_name">Full name <span style={styles.req}>*</span></label>
                    <input id="full_name" name="full_name" style={styles.input}
                           value={form.full_name} onChange={handleChange} autoFocus />

                    <div style={styles.row}>
                        <div style={{ flex: 1 }}>
                            <label style={styles.label} htmlFor="username">Username <span style={styles.req}>*</span></label>
                            <input id="username" name="username" style={styles.input}
                                   value={form.username} onChange={handleChange} autoComplete="username" />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={styles.label} htmlFor="employee_code">Employee ID <span style={styles.req}>*</span></label>
                            <input id="employee_code" name="employee_code" style={styles.input}
                                   value={form.employee_code} onChange={handleChange} />
                        </div>
                    </div>

                    <div style={styles.row}>
                        <div style={{ flex: 1 }}>
                            <label style={styles.label} htmlFor="position">Position</label>
                            <input id="position" name="position" style={styles.input}
                                   value={form.position} onChange={handleChange} placeholder="Optional" />
                        </div>
                        <div style={{ flex: 1 }}>
                            <label style={styles.label} htmlFor="email">Email</label>
                            <input id="email" name="email" type="email" style={styles.input}
                                   value={form.email} onChange={handleChange} placeholder="Optional" />
                        </div>
                    </div>

                    <label style={styles.label} htmlFor="password">Password <span style={styles.req}>*</span></label>
                    <input id="password" name="password" type="password" style={styles.input}
                           value={form.password} onChange={handleChange} autoComplete="new-password" />

                    <label style={styles.label} htmlFor="confirm">Confirm password <span style={styles.req}>*</span></label>
                    <input id="confirm" name="confirm" type="password" style={styles.input}
                           value={form.confirm} onChange={handleChange} autoComplete="new-password" />

                    <p style={styles.hint}>* Required. If you provide an email, a verification code will be sent to it.</p>

                    <button type="submit" style={styles.btn} disabled={loading}>
                        {loading ? 'Creating account…' : 'Create account'}
                    </button>
                </form>

                <p style={styles.footer}>
                    Already have an account?{' '}
                    <Link to="/login" style={styles.link}>Log in</Link>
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
        maxWidth: 480,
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
    row: {
        display: 'flex',
        gap: 12
    },
    label: {
        display: 'block',
        fontSize: 13,
        fontWeight: 600,
        color: '#44506b',
        marginBottom: 5,
        marginTop: 14
    },
    req: {
        color: '#c0392b'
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
    hint: {
        fontSize: 11,
        color: '#8692a8',
        marginTop: 10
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
