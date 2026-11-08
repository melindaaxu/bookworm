import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';

const app = express();
app.use(express.json());

app.use('/api', authRoutes);
app.use('/api', profileRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

await mongoose.connect(process.env.MONGODB_URI);
app.listen(3001, () => console.log('API running on http://localhost:3001'));