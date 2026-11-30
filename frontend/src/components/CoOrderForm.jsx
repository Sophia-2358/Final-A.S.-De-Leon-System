export default function CoOrderForm({ form, msg, loading, onChange, onSubmit }) {
    return (
        <div className="co-card">
            <h2>Place new order</h2>

            <form className="co-form" onSubmit={onSubmit}>

                {/* Customer name */}
                <div className="co-field">
                    <label htmlFor="customer_name">
                        Customer name <span className="co-required">*</span>
                    </label>
                    <input
                        id="customer_name"
                        name="customer_name"
                        type="text"
                        placeholder="e.g. Juan Dela Cruz"
                        value={form.customer_name}
                        onChange={onChange}
                        autoComplete="off"
                    />
                    <span className="co-hint">First and last name required. Each word must start with a capital letter.</span>
                </div>

                {/* Product */}
                <div className="co-field">
                    <label htmlFor="product">
                        Product <span className="co-required">*</span>
                    </label>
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
                    <input
                        id="contact_no"
                        name="contact_no"
                        type="text"
                        inputMode="numeric"
                        placeholder="e.g. 09171234567"
                        maxLength={11}
                        value={form.contact_no}
                        onChange={onChange}
                    />
                    <span className="co-hint">11 digits starting with 09. Numbers only.</span>
                </div>

                {/* Order date */}
                <div className="co-field">
                    <label htmlFor="order_date">
                        Order date <span className="co-required">*</span>
                    </label>
                    <input id="order_date" name="order_date" type="date"
                           value={form.order_date} onChange={onChange} />
                </div>

                {/* Site address */}
                <div className="co-field">
                    <label htmlFor="site_address">Site address</label>
                    <input id="site_address" name="site_address" type="text"
                           placeholder="Street, City, Province"
                           value={form.site_address} onChange={onChange} />
                </div>

                {/* Message / notes — 60% taller */}
                <div className="co-field">
                    <label htmlFor="message">Message / notes</label>
                    <textarea
                        id="message"
                        name="message"
                        className="co-textarea-lg"
                        placeholder="Special requests or notes from the customer"
                        value={form.message}
                        onChange={onChange}
                    />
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
