import express from "express";
import cors from 'cors';
import attendanceScanRoutes from './routes/attendanceScanRoutes.js';
import payrollRecordRoutes from './routes/payrollRecordRoutes.js';

let corsOptions = {
    origin: 'http://localhost:5173',
}; 

// create express app
const app = express();

app.use(express.json());
app.use(cors(corsOptions));
app.use('/api/attendance-scan', attendanceScanRoutes);
app.use('/api/payroll-records', payrollRecordRoutes);

try {
    const port = 3000; // define port variable here for safety 
    app.listen(port, () => {
        console.log(`listening to port ${port}...`);
    });
} catch(e) {
    console.log(e);
}