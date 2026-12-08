import bcrypt from 'bcryptjs';
<<<<<<< HEAD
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
=======
import mongoose, { Types } from 'mongoose';
import { connectDatabase } from './config/database';
import { User } from './models/User';
import { Post } from './models/Post';
import { Follow } from './models/Social';

const writers = [
  ['mira-writes','Mira Sen','mira@example.com','Writing about attention, cities and the things we almost miss.'],['arjun-notes','Arjun Rao','arjun@example.com','Product thinker. Amateur photographer. Professional tea drinker.'],['elena-reads','Elena Brooks','elena@example.com','Books, culture and the quiet work of making things.'],['noah-journal','Noah Williams','noah@example.com','A designer learning to notice before trying to solve.'],['ananya-ink','Ananya Iyer','ananya@example.com','Small essays on memory, language and belonging.'],['sam-fields','Sam Fields','sam@example.com','Growing things, building things, taking the long way home.'],['leah-chen','Leah Chen','leah@example.com','Research, technology and humane ways to work.'],['dev-mehta','Dev Mehta','dev@example.com','Software, systems and the people behind them.'],['olivia-page','Olivia Page','olivia@example.com','Notes from a life spent reading and asking questions.'],['kai-morgan','Kai Morgan','kai@example.com','A collection of observations from the edges of ordinary days.']
] as const;
const stories = [
  ['The case for keeping a commonplace book','A commonplace book is less an archive than a conversation with your future self. A line from a novel, a question from a walk, an idea that arrives while washing dishes: each one gets a place to wait until it becomes useful.','writing,creativity,habits'],
  ['A city is made of small rituals','The same bakery opens before sunrise. The bus driver waits for the person who runs from the corner. A city becomes familiar through repetitions so small that maps cannot contain them.','cities, culture,observation'],
  ['What good interfaces leave out','The best interface is not the one with the most possibilities. It is the one that understands what matters now, makes that action legible, and lets everything else wait.','design,technology,product'],
  ['Learning to work at a human pace','There is a difference between urgency and speed. Urgency asks us to care. Speed asks us to move. Confusing the two is how a calendar fills up while the important work stays untouched.','work,attention,life'],
  ['The quiet usefulness of being a beginner','A beginner has a rare advantage: the world is still full of visible seams. Before expertise makes a process feel inevitable, curiosity can ask why it is built that way at all.','learning,creativity'],
  ['A small theory of digital gardens','A digital garden grows through revisiting. Notes are planted without knowing what they will become; links form paths; old thoughts are pruned or allowed to flower again.','internet,writing,ideas'],
  ['On reading slowly in a fast world','Reading slowly is not a productivity technique. It is a way of giving a sentence enough time to change the shape of a thought.','books,attention,culture'],
  ['The architecture of a good afternoon','A good afternoon has room for one difficult thing, one pleasant interruption and a little time that does not need to justify itself.','life,habits,wellbeing'],
  ['What a walk can teach a designer','A walk makes feedback immediate. The crossing is too short, the sign is hidden, the bench faces the wrong direction. The world is a prototype that people use every day.','design,cities,observation'],
  ['Build tools that respect attention','A tool should reduce the distance between intention and action. It should not turn every spare moment into an invitation to check one more thing.','technology,product,work']
] as const;
async function seed(): Promise<void> {
  try {
    await connectDatabase();
    const passwordHash = await bcrypt.hash('InkwellDemo!2026', 12);
    const users = [] as Array<{_id: Types.ObjectId; username: string}>;
    for (const [username, displayName, email, bio] of writers) {
      const user = await User.findOneAndUpdate(
        { username },
        { $setOnInsert: { username, displayName, email, passwordHash, bio } },
        { upsert: true, new: true },
      );
      users.push({ _id: user._id, username });
    }
    for (let i = 0; i < 40; i++) {
      const [title, body, tags] = stories[i % stories.length];
      const author = users[i % users.length];
      const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}-${i+1}`;
      const paragraphs = [body, 'The interesting part is rarely the first answer. It is what becomes visible when we stay with a question a little longer, compare notes with someone else, and leave enough space for surprise.', 'Perhaps the practice is simple: pay attention, make something honest from what you notice, and share it while it can still start a conversation.'];
      const text = paragraphs.join(' ');
      const content = { type: 'doc', content: paragraphs.map(value => ({ type: 'paragraph', content: [{ type: 'text', text: value }] })) };
      await Post.updateOne({ slug }, { $setOnInsert: { author: author._id, title, slug, excerpt: body.slice(0, 180), content, tags: tags.split(',').map(t=>t.trim()), status: 'published', publishedAt: new Date(Date.now() - i * 86_400_000), readTime: Math.max(1, Math.ceil(text.split(/\s+/).length / 220)) } }, { upsert: true });
    }
    for (let i=0;i<users.length;i++) {
      const follower=users[i]; const following=users[(i+1)%users.length];
      await Follow.updateOne({follower:follower._id,following:following._id},{$setOnInsert:{follower:follower._id,following:following._id}},{upsert:true});
    }
    for (const user of users) {
      const followers = await Follow.countDocuments({ following: user._id }); const following = await Follow.countDocuments({ follower: user._id });
      await User.updateOne({ _id: user._id }, { $set: { followersCount: followers, followingCount: following } });
    }
    console.info('Seeded 10 demo writers, 40 published stories and a starter follow graph. Shared password: InkwellDemo!2026');
  } finally {
    await mongoose.disconnect();
  }
}
seed().catch((error: unknown) => {
  console.error('Seed failed. Confirm MongoDB is running and the replica set is initialized:', error);
  process.exitCode = 1;
});
>>>>>>> 5fff9de (Update existing project files)
