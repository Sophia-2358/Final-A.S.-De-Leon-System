const STEPS = [
    'for_approval','approved','measuring','canvassing',
    'for_payment_materials','fabrication','quality_check','ready','completed'
]
const STEP_LABELS = {
    for_approval:          'For approval',
    approved:              'Approved',
    measuring:             'Measuring',
    canvassing:            'Canvassing',
    for_payment_materials: 'For payment (materials)',
    fabrication:           'Fabrication',
    quality_check:         'Quality check',
    ready:                 'Ready for installation',
    completed:             'Completed'
}

// Render the progress stepper, payment summary, labor input, and order action buttons
export default function TsOrderDetails({
    order, msg, showPayForm, payAmt,
    laborInput, onLaborChange, onLaborSave,
    installDate, onInstallDateChange, onInstallDateSave,
    onPayAmtChange, onShowPayForm,
    onApprove, onNextStatus, onRecordPayment
}) 

{/* Horizontal progress stepper showing the order's current stage */}
            <div className="ts-stepper">
                {STEPS.map((step, i) => {
                    const idx     = STEPS.indexOf(order.status)
                    const done    = i < idx
                    const current = i === idx
                    const isLast  = i === STEPS.length - 1
                    return (
                        <div key={step} className="ts-stepper-item">
                            <div className="ts-stepper-line-wrap">
                                <div className={`ts-stepper-circle ${done ? 'done' : current ? 'current' : ''}`}>
                                    {done ? '✓' : i + 1}
                                </div>
                                {!isLast && <div className={`ts-stepper-track ${done ? 'done' : ''}`} />}
                            </div>
                            <span className={`ts-stepper-label ${done ? 'done' : current ? 'current' : ''}`}>
                                {STEP_LABELS[step]}
                            </span>
                        </div>
                    )
                })}
            </div>
