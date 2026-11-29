// WBS 1.2.1 - Implement sales report generation and filtering
// WBS 1.2.2 - Implement sales summary computation
// WBS 1.2.3 - Implement sales by month analysis
// WBS 1.2.4 - Implement order list and report totals
// WBS 1.2.5 - Implement report printing and PDF export

import { useState } from 'react'
import OwnerLayout    from '../../components/OwnerLayout'
import SrFilterForm   from '../../components/financial-report/SrFilterForm'   // WBS 1.2.1 - Report generation and filtering form
import SrSummaryCards from '../../components/financial-report/SrSummaryCards' // WBS 1.2.2 - Sales summary cards
import SrBarChart     from '../../components/financial-report/SrBarChart'     // WBS 1.2.3 - Sales by month bar chart
import SrOrdersTable  from '../../components/financial-report/SrOrdersTable'  // WBS 1.2.4 - Order list and report totals
import '../../styles/salesReport.css'

// WBS 1.2.1 - Generic fetch helper for the sales report API
async function api(url) {
    const res  = await fetch(url, { credentials: 'include' })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || data.success === false) throw new Error(data.message || 'Something went wrong.')
    return data
}

// WBS 1.2.4 - Format a number as Philippine Peso currency
function peso(n) {
    return '₱' + Number(n || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// WBS 1.2.1 - Root page component that orchestrates filter, summary, chart, table, and export
export default function SalesReport() {
    const [form, setForm]       = useState({ date_from: '', date_to: '', product: '' })
    const [result, setResult]   = useState(null)
    const [msg, setMsg]         = useState(null)
    const [loading, setLoading] = useState(false)

    // WBS 1.2.1 - Sync filter form field changes into local state
    function handleChange(e) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    // WBS 1.2.1 - Validate the filter inputs and fetch the sales report from the API
    async function handleSubmit(e) {
        e.preventDefault()
        setMsg(null)
        if (!form.date_from || !form.date_to)
            return setMsg({ text: 'Please select both a start and end date.', ok: false })
        if (form.date_to < form.date_from)
            return setMsg({ text: 'The end date cannot be before the start date.', ok: false })
        setLoading(true)
        try {
            const params = new URLSearchParams({
                date_from: form.date_from, date_to: form.date_to, product: form.product
            })
            const data = await api(`/api/sales-report?${params}`)
            setResult(data.data)
        } catch (err) {
            setMsg({ text: err.message, ok: false })
        } finally {
            setLoading(false)
        }
    }

    // WBS 1.2.5 - Generate and download the sales report as a PDF file using jsPDF
    async function handleDownloadPDF() {
        if (!result) return

        const { jsPDF } = await import('jspdf')
        const { default: autoTable } = await import('jspdf-autotable')

        const doc = new jsPDF()
        const dateRange = `${form.date_from} to ${form.date_to}`
        const productFilter = form.product || 'All products'

        // WBS 1.2.5 - Write report header with business name, period, and product filter
        doc.setFontSize(16)
        doc.setFont('helvetica', 'bold')
        doc.text('A.S. De Leon Glass and Aluminum', 14, 18)
        doc.setFontSize(12)
        doc.setFont('helvetica', 'normal')
        doc.text('Sales Report', 14, 26)
        doc.setFontSize(10)
        doc.text(`Period: ${dateRange}`, 14, 33)
        doc.text(`Product: ${productFilter}`, 14, 39)

        // WBS 1.2.2 - Write summary section: total sales, order count, average order value
        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')
        doc.text('Summary', 14, 50)
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(10)
        doc.text(`Total Sales:         ${peso(result.summary.total_sales)}`, 14, 57)
        doc.text(`Orders in Period:    ${result.summary.order_count}`, 14, 63)
        doc.text(`Average Order Value: ${peso(result.summary.avg_order)}`, 14, 69)

        // WBS 1.2.4 - Write the orders table with a totals footer row
        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')
        doc.text('Orders Included', 14, 80)

        autoTable(doc, {
            startY: 84,
            head: [['Order No.', 'Customer', 'Product', 'Amount']],
            body: result.orders.map(o => [
                o.order_no,
                o.customer_name,
                o.product || '—',
                peso(o.total_amount)
            ]),
            foot: [['', '', 'Total', peso(result.summary.total_sales)]],
            headStyles:  { fillColor: [40, 48, 192], textColor: 255, fontStyle: 'bold' },
            footStyles:  { fillColor: [240, 242, 251], textColor: [23, 32, 51], fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [248, 249, 253] },
            styles: { fontSize: 9, cellPadding: 4 },
            columnStyles: { 3: { halign: 'right' } }
        })

        // WBS 1.2.5 - Add page number and generation date to each page footer
        const pageCount = doc.getNumberOfPages()
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i)
            doc.setFontSize(8)
            doc.setTextColor(150)
            doc.text(
                `Page ${i} of ${pageCount} — Generated ${new Date().toLocaleDateString('en-PH')}`,
                doc.internal.pageSize.getWidth() / 2,
                doc.internal.pageSize.getHeight() - 10,
                { align: 'center' }
            )
        }

        doc.save(`sales-report-${form.date_from}-${form.date_to}.pdf`)
    }

    return (
        <OwnerLayout active="sales-reports">
            <div className="sr-page">
                <div className="sr-header">
                    <div>
                        <h1>Sales report</h1>
                        <p>Built from recorded customer orders</p>
                    </div>
                    {/* WBS 1.2.5 - Print and PDF download buttons */}
                    <div className="sr-header-btns no-print">
                        <button onClick={() => window.print()} disabled={!result}>
                            Print
                        </button>
                        <button
                            onClick={handleDownloadPDF}
                            disabled={!result}
                            style={{ background: '#2530c0', color: '#fff', border: 'none', fontWeight: 'bold' }}
                        >
                            Download PDF
                        </button>
                    </div>
                </div>

                {/* WBS 1.2.1 - Date range and product filter form */}
                <SrFilterForm
                    form={form} msg={msg} loading={loading}
                    onChange={handleChange} onSubmit={handleSubmit}
                />

                {/* WBS 1.2.2 - Summary cards: total sales, order count, average order value */}
                <SrSummaryCards summary={result?.summary ?? null} />

                <div className="sr-detail">
                    {/* WBS 1.2.3 - Monthly sales bar chart */}
                    <SrBarChart monthly={result?.monthly ?? []} />
                    {/* WBS 1.2.4 - Order list table with totals footer */}
                    <SrOrdersTable
                        orders={result?.orders ?? []}
                        totalSales={result?.summary?.total_sales ?? 0}
                    />
                </div>
            </div>
        </OwnerLayout>
    )
}
