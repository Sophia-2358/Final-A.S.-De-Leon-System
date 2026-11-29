import { Link } from 'react-router-dom'
import logo from '../assets/logo.png'

export default function Welcome() {
    return (
        <div className="layout-centered">
            <div style={styles.card}>
                <img src={logo} alt="A.S. De Leon Glass and Aluminum" style={styles.logo} />
                <h1 style={styles.title}>A.S. De Leon</h1>
                <p style={styles.sub}>Glass and Aluminum Fabrication</p>
                <p style={styles.desc}>Order Management and Payroll System</p>
                <div style={styles.btnGroup}>
                    <Link to="/login" style={{ ...styles.btn, ...styles.btnPrimary }}>
                        Log in
                    </Link>
                    <Link to="/signup" style={{ ...styles.btn, ...styles.btnOutline }}>
                        Create account
                    </Link>
                </div>
            </div>
        </div>
    )
}

const styles = {
    card: {
        background: '#fff',
        borderRadius: 16,
        boxShadow: '0 8px 32px rgba(20,30,70,0.12)',
        padding: '48px 40px',
        maxWidth: 400,
        width: '100%',
        textAlign: 'center'
    },
    logo: {
        width: 120,
        marginBottom: 24
    },
    title: {
        fontSize: 28,
        fontWeight: 700,
        color: '#162033',
        marginBottom: 4
    },
    sub: {
        fontSize: 15,
        color: '#44506b',
        marginBottom: 4
    },
    desc: {
        fontSize: 13,
        color: '#8692a8',
        marginBottom: 36
    },
    btnGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: 12
    },
    btn: {
        display: 'block',
        padding: '13px 0',
        borderRadius: 8,
        fontWeight: 700,
        fontSize: 15,
        textDecoration: 'none',
        transition: 'opacity 0.15s'
    },
    btnPrimary: {
        background: '#2530c0',
        color: '#fff'
    },
    btnOutline: {
        background: '#fff',
        color: '#2530c0',
        border: '1.5px solid #2530c0'
    }
}
