import express from 'express'; 
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import db from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import cookieParser from 'cookie-parser';

dotenv.config();

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

app.get('/', (req, res) => {
    res.send('Ecommerce API Running');
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/vendors', vendorRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});