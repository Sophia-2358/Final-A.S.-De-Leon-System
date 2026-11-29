// New order form — customer name + order details.

export default function CoOrderForm({ form, msg, loading, onChange, onSubmit }) {
    return (
        <div className="co-card">
            <h2>Place new order</h2>

            <form className="co-form" onSubmit={onSubmit}>

                {/* Customer name */}
                <div className="co-field">
                    <label htmlFor="customer_name">Customer name <span style={{ color: '#c0392b' }}>*</span></label>
                    <input
                        id="customer_name"
                        name="customer_name"
                        type="text"
                        placeholder="Enter customer name"
                        value={form.customer_name}
                        onChange={onChange}
                        autoComplete="off"
                    />
                </div>

                {/* Product */}
                <div className="co-field">
                    <label htmlFor="product">Product <span style={{ color: '#c0392b' }}>*</span></label>
                    <select id="product" name="product"
                            value={form.product} onChange={onChange}>
                        <option value="">— Select a product —</option>
                        <option>Sliding window</option>
                        <option>Jalousie</option>
                        <option>Fixed window</option>
                        <option>Sliding door</option>
                        <option>Estante</option>
                        <option>Wall Mirror</option>
                        <option>Candy Case</option>
                        <option>Aquarium</option>
                        <option>Shower Enclosure</option>
                        <option>Glass Railing</option>
                    </select>
                </div>

                {/* Contact no. */}
                <div className="co-field">
                    <label htmlFor="contact_no">Contact no.</label>
                    <input id="contact_no" name="contact_no" type="text"
                           placeholder="e.g. 09171234567"
                           value={form.contact_no} onChange={onChange} />
                </div>

                {/* Order date */}
                <div className="co-field">
                    <label htmlFor="order_date">Order date <span style={{ color: '#c0392b' }}>*</span></label>
                    <input id="order_date" name="order_date" type="date"
                           value={form.order_date} onChange={onChange} required />
                </div>

                {/* Site address */}
                <div className="co-field">
                    <label htmlFor="site_address">Site address</label>
                    <input id="site_address" name="site_address" type="text"
                           placeholder="Street, City, Province"
                           value={form.site_address} onChange={onChange} />
                </div>

                {/* Message */}
                <div className="co-field">
                    <label htmlFor="message">Message / notes</label>
                    <textarea id="message" name="message" rows={3}
                              placeholder="Special requests or notes from the customer"
                              value={form.message} onChange={onChange} />
                </div>

                {/* Feedback */}
                {msg.text && (
                    <p className={`co-msg ${msg.ok ? 'ok' : 'error'}`}>{msg.text}</p>
                )}

                <button type="submit" className="co-btn co-btn-primary" disabled={loading}>
                    {loading ? 'Placing order…' : 'Place order'}
                </button>
            </form>
        </div>
    )
}
