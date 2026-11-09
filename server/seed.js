import 'dotenv/config';
import bcrypt from 'bcrypt';
import User from './models/User.js';

User.deleteAll();
User.create({
  username: 'erika',
  email: 'erika@test.com',
  passwordHash: await bcrypt.hash('password123', 12),
});
User.create({
  username: 'sam',
  email: 'sam@test.com',
  passwordHash: await bcrypt.hash('password123', 12),
});
console.log('Seeded');