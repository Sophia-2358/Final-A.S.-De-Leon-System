import { useState } from 'react'
import OwnerLayout  from '../../components/OwnerLayout'
import CoOrderForm  from '../../components/CoOrderForm'
import '../../styles/customerOrders.css'

async function api(url, { method = 'GET', body } = {}) {
    const res  = await fetch(url, {
        method,
        credentials: 'include',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body:    body ? JSON.stringify(body) : undefined
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.success === false) throw new Error(data.message || 'Something went wrong.')
    return data
}

const EMPTY_FORM = {
    customer_name: '',
    product:       '',
    order_date:    '',
    contact_no:    '',
    site_address:  '',
    message:       ''
}

// Validate name: at least two words, each starting with a capital letter, letters only
function validateName(name) {
    const trimmed = (name || '').trim()
    if (!trimmed) return 'Please enter a customer name.'
    const words = trimmed.split(/\s+/).filter(Boolean)
    if (words.length < 2) return 'Please enter both first and last name.'
    for (const word of words) {
        if (!/^[A-ZÁÉÍÓÚÑ]/.test(word)) return 'Each name must start with a capital letter (e.g. Juan Dela Cruz).'
        if (!/^[A-Za-záéíóúñÁÉÍÓÚÑ'\-.]+$/.test(word)) return 'Name must contain letters only — no numbers or special characters.'
    }
    return null
}

// Validate contact: optional, but if given must be 11 digits starting with 09
function validateContact(contact) {
    const val = (contact || '').trim()
    if (!val) return null
    if (!/^\d+$/.test(val)) return 'Contact number must contain digits only — no letters or spaces.'
    if (val.length !== 11)  return 'Contact number must be exactly 11 digits.'
    if (!val.startsWith('09')) return 'Contact number must start with 09.'
    return null
}

export default function CustomerOrders() {
    const [form, setForm]       = useState(EMPTY_FORM)
    const [msg, setMsg]         = useState({ text: '', ok: true })
    const [loading, setLoading] = useState(false)

    function handleChange(e) {
        const { name, value } = e.target
        // Strip non-digits from contact number field as the user types
        if (name === 'contact_no') {
            setForm(prev => ({ ...prev, contact_no: value.replace(/\D/g, '').slice(0, 11) }))
            return
        }
        setForm(prev => ({ ...prev, [name]: value }))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setMsg({ text: '', ok: true })

        // Frontend validation
        const nameErr = validateName(form.customer_name)
        if (nameErr) return setMsg({ text: nameErr, ok: false })

        if (!form.product) return setMsg({ text: 'Please select a product.', ok: false })
        if (!form.order_date) return setMsg({ text: 'Please enter the order date.', ok: false })

        const contactErr = validateContact(form.contact_no)
        if (contactErr) return setMsg({ text: contactErr, ok: false })

        setLoading(true)
        try {
            const result = await api('/api/orders', {
                method: 'POST',
                body: {
                    customer_name: form.customer_name.trim(),
                    product:       form.product,
                    order_date:    form.order_date,
                    contact_no:    form.contact_no   || null,
                    site_address:  form.site_address || null,
                    message:       form.message      || null
                }
            })
            setMsg({ text: `Order ${result.data.order_no} placed successfully.`, ok: true })
            setForm(EMPTY_FORM)
        } catch (err) {
            setMsg({ text: err.message, ok: false })
        } finally {
            setLoading(false)
        }
    }

    return (
        <OwnerLayout active="customer-orders">
            <div className="co-page">
                <div className="co-header">
                    <div>
                        <h1>Customer orders</h1>
                        <p>Place new orders on behalf of customers</p>
                    </div>
                </div>

                <CoOrderForm
                    form={form}
                    msg={msg}
                    loading={loading}
                    onChange={handleChange}
                    onSubmit={handleSubmit}
                />
            </div>
        </OwnerLayout>
    )
}