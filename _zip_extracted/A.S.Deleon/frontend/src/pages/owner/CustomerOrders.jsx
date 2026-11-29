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

export default function CustomerOrders() {
    const [form, setForm]       = useState(EMPTY_FORM)
    const [msg, setMsg]         = useState({ text: '', ok: true })
    const [loading, setLoading] = useState(false)

    function handleChange(e) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setMsg({ text: '', ok: true })

        if (!form.customer_name.trim()) return setMsg({ text: 'Please enter a customer name.', ok: false })
        if (!form.product)              return setMsg({ text: 'Please select a product.', ok: false })
        if (!form.order_date)           return setMsg({ text: 'Please enter the order date.', ok: false })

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
