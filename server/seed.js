import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './models/User.js';

await mongoose.connect(process.env.MONGODB_URI);
await User.deleteMany({});
await User.create([
  { username: 'erika', email: 'erika@test.com', passwordHash: await bcrypt.hash('password123', 12) },
  { username: 'sam', email: 'sam@test.com', passwordHash: await bcrypt.hash('password123', 12) },
]);
console.log('Seeded');
await mongoose.disconnect();