import { connectDB, disconnectDB } from './config/db.js';
import { User } from './models/User.js';
import { Property } from './models/Property.js';

const demoUsers = [
  { username: 'alice', email: 'alice@example.com', password: 'password123', name: 'Alice Carter', phone: '+1 202 555 0100' },
  { username: 'bob', email: 'bob@example.com', password: 'password123', name: 'Bob Nguyen', phone: '+44 20 7946 0958' },
];

const sampleImages = [
  'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800',
  'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?w=800',
  'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
];

const propertyTemplates = [
  { title: 'Sunny Downtown Apartment', city: 'New York', country: 'USA', price: 2400, propertyType: 'Apartment', purpose: 'rent' },
  { title: 'Cozy Studio Near the Park', city: 'London', country: 'UK', price: 1500, propertyType: 'Studio', purpose: 'rent' },
  { title: 'Modern Family House', city: 'Toronto', country: 'Canada', price: 540000, propertyType: 'House', purpose: 'sale' },
  { title: 'Beachfront Studio', city: 'Lisbon', country: 'Portugal', price: 1200, propertyType: 'Studio', purpose: 'rent' },
  { title: 'Spacious Suburban House', city: 'New York', country: 'USA', price: 720000, propertyType: 'House', purpose: 'sale' },
  { title: 'Loft Apartment with City View', city: 'London', country: 'UK', price: 3100, propertyType: 'Apartment', purpose: 'rent' },
];

async function seed() {
  await connectDB();

  await Promise.all([User.deleteMany({}), Property.deleteMany({})]);
  console.log('Cleared existing users and properties');

  const createdUsers = [];
  for (const u of demoUsers) {
    const passwordHash = await User.hashPassword(u.password);
    const user = await User.create({
      username: u.username,
      email: u.email,
      passwordHash,
      name: u.name,
      phone: u.phone,
    });
    createdUsers.push(user);
  }
  console.log(`Created ${createdUsers.length} demo users (password: password123)`);

  const properties = propertyTemplates.map((tpl, i) => ({
    ...tpl,
    description: `${tpl.title} — a great ${tpl.propertyType.toLowerCase()} located in ${tpl.city}, ${tpl.country}. Comfortable, well maintained and ready to move in.`,
    images: [sampleImages[i % sampleImages.length]],
    owner: createdUsers[i % createdUsers.length]._id,
  }));

  await Property.insertMany(properties);
  console.log(`Created ${properties.length} demo properties`);

  await disconnectDB();
  console.log('Seed complete');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
