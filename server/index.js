import 'dotenv/config';
import express from 'express';
import authRoutes from './routes/auth.js';
import profileRoutes from './routes/profiles.js';
import bookRoutes from './routes/books.js';   // with the other imports
app.use('/api', bookRoutes);                    // with the other app.use lines

const app = express();
app.use(express.json());

app.use('/api', authRoutes);
app.use('/api', profileRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
});

app.listen(3001, () => console.log('API running on http://localhost:3001'));