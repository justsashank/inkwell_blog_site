import bcrypt from 'bcryptjs';
import { connectDatabase } from './config/database';
import { User } from './models/User';

async function seed(): Promise<void> {
  await connectDatabase();
  const passwordHash = await bcrypt.hash('InkwellDemo!2026', 12);
  const writers = [
    ['mira-writes','Mira Sen','mira@example.com'],['arjun-notes','Arjun Rao','arjun@example.com'],['elena-reads','Elena Brooks','elena@example.com'],
    ['noah-journal','Noah Williams','noah@example.com'],['ananya-ink','Ananya Iyer','ananya@example.com'],['sam-fields','Sam Fields','sam@example.com'],
    ['leah-chen','Leah Chen','leah@example.com'],['dev-mehta','Dev Mehta','dev@example.com'],['olivia-page','Olivia Page','olivia@example.com'],['kai-morgan','Kai Morgan','kai@example.com']
  ] as const;
  for (const [username, displayName, email] of writers) await User.updateOne({ username }, { $setOnInsert: { username, displayName, email, passwordHash, bio: 'Collecting small observations about work, culture and the everyday.' } }, { upsert: true });
  console.info('Seeded 10 demo accounts. Shared password: InkwellDemo!2026');
  process.exit(0);
}
seed().catch((error: unknown) => { console.error(error); process.exit(1); });
