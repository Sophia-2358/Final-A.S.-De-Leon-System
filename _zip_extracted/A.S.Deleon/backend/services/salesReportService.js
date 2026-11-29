// WBS 1.2.1 - Implement sales report generation and filtering
// WBS 1.2.2 - Implement sales summary computation
// WBS 1.2.3 - Implement sales by month analysis
// WBS 1.2.4 - Implement order list and report totals

import * as orderModel from '../models/SalesReport.js';

const fail = (status, message) => Object.assign(new Error(message), { status });

// WBS 1.2.1 - Validate filter inputs, fetch filtered orders, and assemble the full report payload
// WBS 1.2.2 - Compute total sales, order count, and average order value for the summary
// WBS 1.2.3 - Group orders by month to build the monthly sales breakdown
// WBS 1.2.4 - Map the raw order rows into the report order list
export const generateReport = async (date_from, date_to, product) => {
    if (!date_from || !date_to) throw fail(400, 'date_from and date_to are required.');
    if (date_to < date_from)   throw fail(400, 'The end date cannot be before the start date.');

    // WBS 1.2.1 - Retrieve completed orders within the specified date range and product filter
    const orders      = await orderModel.fetchForReport(date_from, date_to, product || null);

    // WBS 1.2.2 - Aggregate total sales, order count, and average order value
    const total_sales = orders.reduce((sum, o) => sum + Number(o.total_amount), 0);
    const order_count = orders.length;
    const avg_order   = order_count > 0 ? total_sales / order_count : 0;

    // WBS 1.2.3 - Accumulate totals and counts per calendar month
    const byMonth = {};
    for (const o of orders) {
        if (!byMonth[o.month_key]) byMonth[o.month_key] = { month: o.month_key, total: 0, count: 0 };
        byMonth[o.month_key].total += Number(o.total_amount);
        byMonth[o.month_key].count += 1;
    }

    return {
        // WBS 1.2.2 - Return the computed summary metrics
        summary: {
            total_sales:  parseFloat(total_sales.toFixed(2)),
            order_count,
            avg_order:    parseFloat(avg_order.toFixed(2))
        },
        // WBS 1.2.3 - Return months sorted chronologically for the bar chart
        monthly: Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month)),
        // WBS 1.2.4 - Return the flattened order list for the report table
        orders: orders.map(o => ({
            id:            o.id,
            order_no:      o.order_no,
            customer_name: o.customer_name,
            product:       o.product,
            total_amount:  Number(o.total_amount),
            created_at:    o.created_at
        }))
    };
};
