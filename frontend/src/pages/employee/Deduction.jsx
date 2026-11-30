import { useState, useEffect }    from 'react'
import { useNavigate }            from 'react-router-dom'
import EmployeeSidebar            from '../../components/EmployeeSidebar'
import WeekPicker, { buildWeeks } from '../../components/WeekPicker'
import StatCard                   from '../../components/StatCard'
import RecordsTable               from '../../components/RecordsTable'
import '../../styles/employee.css'

function dateKey(d) {
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${d.getFullYear()}-${mm}-${dd}`
}

function money(value) {
    return Number(value).toLocaleString('en-PH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })
}

// Build an array of all 7 days (Mon–Sun) for a given week Monday date string
function buildWeekDays(mondayStr) {
    const days = []
    const monday = new Date(mondayStr)
    for (let i = 0; i < 7; i++) {
        const d = new Date(monday)
        d.setDate(monday.getDate() + i)
        days.push(dateKey(d))
    }
    return days
}

export default function Deduction() {
    const weeks                 = buildWeeks()
    const [user, setUser]       = useState(null)
    const [week, setWeek]       = useState(weeks[0]?.value ?? '')
    const [summary, setSummary] = useState(null)   // { hours_late, days_absent, wrong_projects_amount, total_deduction }
    const [days, setDays]       = useState([])
    const [rates, setRates]     = useState(null)   // { late_per_hour, absent_per_day, daily_rate }
    const [error, setError]     = useState('')
    const [loading, setLoading] = useState(false)
    const navigate              = useNavigate()

    // 1. Verify session
    useEffect(() => {
        let cancelled = false
        async function checkSession() {
            try {
                const res  = await fetch('/api/auth/me', { credentials: 'include' })
                const data = await res.json().catch(() => ({}))
                if (cancelled) return
                if (!res.ok || !data.user || data.user.role !== 'employee') {
                    navigate('/login')
                    return
                }
                setUser(data.user)
            } catch {
                if (!cancelled) navigate('/login')
            }
        }
        checkSession()
        return () => { cancelled = true }
    }, [navigate])

    // 2. Fetch deduction + attendance data for selected week
    useEffect(() => {
        if (!user || !week) return
        let cancelled = false

        async function loadDeductions() {
            setLoading(true)
            setError('')

            try {
                const monday = new Date(week)
                const sunday = new Date(monday)
                sunday.setDate(monday.getDate() + 6)
                const dateTo = dateKey(sunday)

                // Fetch attendance records and payroll in parallel
                const [attRes, payRes] = await Promise.all([
                    fetch(`/api/attendance/employee/${user.id}`, { credentials: 'include' }),
                    fetch(
                        `/api/payroll/${user.id}?date_from=${week}&date_to=${dateTo}&total_working_days=5`,
                        { credentials: 'include' }
                    )
                ])

                const [attData, payData] = await Promise.all([
                    attRes.json().catch(() => ({})),
                    payRes.json().catch(() => ({}))
                ])

                if (cancelled) return

                // ---- Attendance records (always processed regardless of payroll) ----
                const weekRecords = (attData.data || []).filter(r => {
                    const d = new Date(r.work_date)
                    return d >= monday && d <= sunday
                })

                // Build a map keyed by date string for quick lookup
                const attByDate = {}
                for (const r of weekRecords) {
                    attByDate[dateKey(new Date(r.work_date))] = r
                }

                // Build daily rows — only dates that have an actual attendance record
                // (no phantom absent rows for days with zero DB records)
                const weekDays = buildWeekDays(week).slice(0, 5) // Mon–Fri keys
                setDays(weekDays.reduce((acc, dk) => {
                    const r = attByDate[dk]
                    if (!r) return acc   // no record at all — skip entirely
                    const dateObj = new Date(dk)
                    const label = dateObj.toLocaleDateString('en-PH', {
                        month: 'short', day: 'numeric', year: 'numeric'
                    })
                    acc.push({
                        label,
                        time_in:  r.time_in
                                      ? new Date(r.time_in).toLocaleTimeString('en-PH',  { hour: '2-digit', minute: '2-digit' })
                                      : null,
                        time_out: r.time_out
                                      ? new Date(r.time_out).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' })
                                      : null,
                        hours:    (r.time_in && r.time_out)
                                      ? (new Date(r.time_out) - new Date(r.time_in)) / 3600000
                                      : null,
                        status: r.status
                    })
                    return acc
                }, []))

                // ---- Payroll / deduction summary ----
                if (!payRes.ok || payData.success === false) {
                    // No payroll data means no deductions yet — just show zeros
                    setSummary({
                        hours_late:            '0.00',
                        days_absent:           0,
                        wrong_projects_amount: 0,
                        total_deduction:       '0.00'
                    })
                    setRates({ late_per_hour: '50.00', absent_per_day: '400.00', daily_rate: '400.00' })
                    return
                }

                const p = payData.data

                setSummary({
                    hours_late:            (p.total_late_minutes / 60).toFixed(2),
                    days_absent:           p.days_absent,
                    wrong_projects_amount: p.error_deduction,
                    total_deduction:       (p.absence_deduction + p.late_deduction + p.error_deduction).toFixed(2)
                })

                const latePerHour  = p.late_deduction && p.total_late_minutes
                    ? (p.late_deduction / (p.total_late_minutes / 60)).toFixed(2)
                    : '50.00'
                const absentPerDay = p.absence_deduction && p.days_absent
                    ? (p.absence_deduction / p.days_absent).toFixed(2)
                    : '400.00'
                // daily_rate = gross_pay / days_present (or absent_rate when no data)
                const dailyRate = p.gross_pay && p.days_present
                    ? (p.gross_pay / p.days_present).toFixed(2)
                    : absentPerDay

                setRates({
                    late_per_hour:  latePerHour,
                    absent_per_day: absentPerDay,
                    daily_rate:     dailyRate
                })

            } catch {
                if (!cancelled) setError('Cannot reach the server. Please check if the backend is running.')
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        loadDeductions()
        return () => { cancelled = true }
    }, [user, week])

    // Build salary table rows — only from days that have an actual attendance record
    const salaryRows = (() => {
        if (!days.length || !rates) return []
        const dailyRate    = parseFloat(rates.daily_rate)    || 400
        const latePerHour  = parseFloat(rates.late_per_hour) || 50

        return days.map(d => {
            const lateHours = (() => {
                if (!d.time_in) return 0
                const timeParts = d.time_in.match(/(\d+):(\d+)\s*(AM|PM)/i)
                if (!timeParts) return 0
                let h = parseInt(timeParts[1], 10)
                const m = parseInt(timeParts[2], 10)
                const period = timeParts[3].toUpperCase()
                if (period === 'PM' && h !== 12) h += 12
                if (period === 'AM' && h === 12) h = 0
                const totalMinutes = h * 60 + m
                const lateMinutes  = Math.max(0, totalMinutes - 8 * 60)
                return lateMinutes / 60
            })()

            const earlyHours = (() => {
                if (!d.time_out) return 0
                const timeParts = d.time_out.match(/(\d+):(\d+)\s*(AM|PM)/i)
                if (!timeParts) return 0
                let h = parseInt(timeParts[1], 10)
                const m = parseInt(timeParts[2], 10)
                const period = timeParts[3].toUpperCase()
                if (period === 'PM' && h !== 12) h += 12
                if (period === 'AM' && h === 12) h = 0
                const totalMinutes = h * 60 + m
                const earlyMinutes = Math.max(0, 17 * 60 - totalMinutes)
                return earlyMinutes / 60
            })()

            const totalLateHours = lateHours + earlyHours
            // Flat ₱50 deduction if late by more than 30 minutes; 30 min or less = no deduction
            const lateMinutesRaw = Math.round(totalLateHours * 60)
            const deduction = lateMinutesRaw > 30 ? latePerHour : 0
            const net       = parseFloat(Math.max(0, dailyRate - deduction).toFixed(2))

            return {
                label:     d.label,
                gross:     dailyRate,
                deduction,
                net
            }
        })
    })()

    const totalGross     = salaryRows.reduce((s, r) => s + r.gross,     0)
    const totalDeduction = salaryRows.reduce((s, r) => s + r.deduction, 0)
    const totalNet       = salaryRows.reduce((s, r) => s + r.net,       0)

    // Pick the week label for the salary table header
    const weekLabel = weeks.find(w => w.value === week)?.label ?? week

    return (
        <div className="layout-portal">
            <div className="portal">
                <EmployeeSidebar userName={user?.full_name} activePage="deduction" />

                <main className="content">
                    <header className="page-head page-head-row">
                        <div>
                            <h1>Deduction History This Week</h1>
                            <p>Your salary deduction</p>
                        </div>
                        <WeekPicker weeks={weeks} value={week} onChange={setWeek} />
                    </header>

                    {error   && <p className="alert show" role="alert">{error}</p>}
                    {loading && !error && <p style={{ color: '#66718c', fontSize: 14 }}>Loading…</p>}

                    {/* Weekly deduction summary */}
                    {summary && (
                        <>
                            <section className="stats" aria-label="Weekly deductions">
                                <StatCard label="Hours Late"      value={summary.hours_late}                   sub="this week" />
                                <StatCard label="Day/s Absent"    value={summary.days_absent}                  sub="this week" />
                                <StatCard label="Wrong Project/s" value={money(summary.wrong_projects_amount)} sub="In PHP" />
                                <StatCard label="Total deduction" value={money(summary.total_deduction)}       sub="In PHP" />
                            </section>
                            {rates && (
                                <p className="rate-note">
                                    Rates: PHP {money(rates.late_per_hour)} per hour late, PHP {money(rates.absent_per_day)} per day absent.
                                </p>
                            )}
                        </>
                    )}

                    {!loading && !error && !summary && (
                        <p style={{ color: '#66718c', fontSize: 14, marginBottom: 16 }}>
                            No deduction records for this week.
                        </p>
                    )}

                    {/* Daily attendance records */}
                    <article className="panel" style={{ marginBottom: 20 }}>
                        <h2>Daily records</h2>
                        <RecordsTable days={days} />
                    </article>

                    {/* Salary summary table */}
                    <article className="panel">
                        <h2>Salary</h2>
                        <p className="salary-week-label">{weekLabel}</p>
                        <div className="table-wrap">
                            <table className="records salary-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Gross Salary</th>
                                        <th>Deduction</th>
                                        <th>Net Salary</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {salaryRows.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} style={{ textAlign: 'center', color: '#66718c' }}>
                                                No records for this week.
                                            </td>
                                        </tr>
                                    ) : salaryRows.map((row, i) => (
                                        <tr key={i}>
                                            <td>{row.label}</td>
                                            <td>₱{money(row.gross)}</td>
                                            <td className={row.deduction > 0 ? 'salary-deduct' : ''}>
                                                {row.deduction > 0 ? `−₱${money(row.deduction)}` : '—'}
                                            </td>
                                            <td className="salary-net">₱{money(row.net)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                {salaryRows.length > 0 && (
                                    <tfoot>
                                        <tr className="salary-total-row">
                                            <td><strong>Total</strong></td>
                                            <td><strong>₱{money(totalGross)}</strong></td>
                                            <td className={totalDeduction > 0 ? 'salary-deduct' : ''}>
                                                {totalDeduction > 0 ? <strong>−₱{money(totalDeduction)}</strong> : '—'}
                                            </td>
                                            <td className="salary-net"><strong>₱{money(totalNet)}</strong></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </article>
                </main>
            </div>
        </div>
    )
}
