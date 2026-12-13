
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client.ts";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Starting database seed...");

  // 1. Find your existing primary account
  const primary = await prisma.user.findUnique({
    where: {
      email: process.env.PRIMARY_EMAIL,
    },
  });

  if (!primary) {
    throw new Error(
      "Primary account not found. Check your PRIMARY_EMAIL in .env"
    );
  }

  console.log(`Found primary account: @${primary.username}`);

  // 2. Create supporting users
  const userData = [
    {
      username: "alexdev",
      email: "alex@example.com",
      clerkId: "seed_clerk_alex",
      name: "Alex Morgan",
      bio: "Software engineer. Building cool things.",
      image: "https://i.pravatar.cc/300?img=12",
      location: "London, UK",
      website: "https://example.com",
    },
    {
      username: "jesswrites",
      email: "jess@example.com",
      clerkId: "seed_clerk_jess",
      name: "Jessica Cole",
      bio: "Writer, reader and occasional overthinker.",
      image: "https://i.pravatar.cc/300?img=47",
      location: "Toronto, Canada",
    },
    {
      username: "mikecodes",
      email: "mike@example.com",
      clerkId: "seed_clerk_mike",
      name: "Michael James",
      bio: "Backend developer. JavaScript enthusiast.",
      image: "https://i.pravatar.cc/300?img=13",
      location: "New York, USA",
    },
    {
      username: "sarahjpg",
      email: "sarah@example.com",
      clerkId: "seed_clerk_sarah",
      name: "Sarah Williams",
      bio: "Photography, fashion and everyday life.",
      image: "https://i.pravatar.cc/300?img=44",
      location: "Lagos, Nigeria",
    },
    {
      username: "davidfx",
      email: "david@example.com",
      clerkId: "seed_clerk_david",
      name: "David Okoro",
      bio: "Tech, startups and everything in between.",
      image: "https://i.pravatar.cc/300?img=11",
      location: "Abuja, Nigeria",
    },
  ];

  const users = {};

  for (const data of userData) {
    users[data.username] = await prisma.user.upsert({
      where: { username: data.username },
      update: {},
      create: data,
    });
  }

  users[primary.username] = primary;

  const allUsers = Object.values(users);

  console.log("✅ Users created");

  // 3. Create posts
  const postData = [
    {
      author: primary,
      content: "Finally getting around to building something I've wanted to build for a while. Excited to see where this goes.",
    },
    {
      author: users.alexdev,
      content: "PostgreSQL is honestly one of my favourite technologies to work with.",
    },
    {
      author: users.jesswrites,
      content: "Sometimes you just need to disappear for a bit and figure things out.",
    },
    {
      author: users.mikecodes,
      content: "The difference between writing code that works and writing code that scales is interesting.",
    },
    {
      author: users.sarahjpg,
      content: "A little photo dump from this weekend.",
      image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1000",
    },
    {
      author: users.davidfx,
      content: "Everyone wants to build the next big thing. Nobody wants to do the boring work.",
    },
    {
      author: primary,
      content: "Spent the entire day debugging one issue. Turns out it was one missing await.",
    },
    {
      author: users.alexdev,
      content: "What database are you using for your current project?",
    },
    {
      author: users.mikecodes,
      content: "Just finished implementing authentication. Next up: notifications.",
    },
    {
      author: users.jesswrites,
      content: "Your twenties will teach you that not everything deserves a reaction.",
    },
    {
      author: users.sarahjpg,
      content: "New week, new energy.",
      image: "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?w=1000",
    },
    {
      author: users.davidfx,
      content: "Unpopular opinion: consistency beats motivation every single time.",
    },
  ];

  const posts = [];

  for (const data of postData) {
    const existing = await prisma.post.findFirst({
      where: {
        authorId: data.author.id,
        content: data.content,
      },
    });

    const post = existing || await prisma.post.create({
      data: {
        authorId: data.author.id,
        content: data.content,
        image: data.image || null,
      },
    });

    posts.push(post);
  }

  console.log("✅ Posts created");

  // 4. Create follow relationships
  const followPairs = [
    [primary, users.alexdev],
    [primary, users.mikecodes],
    [primary, users.jesswrites],
    [users.alexdev, primary],
    [users.alexdev, users.mikecodes],
    [users.jesswrites, primary],
    [users.jesswrites, users.sarahjpg],
    [users.mikecodes, primary],
  ];

  await prisma.follows.createMany({
    data: followPairs.map(([follower, following]) => ({
      followerId: follower.id,
      followingId: following.id,
    })),
    skipDuplicates: true,
  });

  console.log("✅ Follows created");

  // 5. Create likes
  const likePairs = [
    [users.alexdev, 0],
    [users.mikecodes, 0],
    [users.jesswrites, 0],
    [primary, 1],
    [users.sarahjpg, 1],
    [users.davidfx, 1],
    [primary, 3],
    [users.alexdev, 3],
    [users.jesswrites, 4],
    [users.mikecodes, 5],
    [users.sarahjpg, 5],
    [users.davidfx, 9],
  ];

  await prisma.like.createMany({
    data: likePairs.map(([user, postIndex]) => ({
      userId: user.id,
      postId: posts[postIndex].id,
    })),
    skipDuplicates: true,
  });

  console.log("✅ Likes created");

  // 6. Create comments
  const commentData = [
    [users.alexdev, 0, "This is actually exciting. Looking forward to seeing it!"],
    [users.mikecodes, 0, "What stack are you using?"],
    [users.jesswrites, 0, "Love this. Keep going!"],
    [primary, 1, "Couldn't agree more. Postgres is solid."],
    [users.sarahjpg, 1, "Been meaning to learn it properly."],
    [users.davidfx, 8, "Authentication is just the beginning 😂"],
    [users.alexdev, 8, "Notifications can get surprisingly complicated."],
    [primary, 9, "This is a lesson I keep learning."],
    [users.mikecodes, 11, "Consistency is definitely underrated."],
    [users.sarahjpg, 11, "Needed this reminder today."],
  ];

  const comments = [];

  for (const [author, postIndex, content] of commentData) {
    let comment = await prisma.comment.findFirst({
      where: {
        authorId: author.id,
        postId: posts[postIndex].id,
        content,
      },
    });

    if (!comment) {
      comment = await prisma.comment.create({
        data: {
          authorId: author.id,
          postId: posts[postIndex].id,
          content,
        },
      });
    }

    comments.push(comment);
  }

  console.log("✅ Comments created");

  // 7. Create notifications
  const notificationData = [
    {
      user: primary,
      creator: users.alexdev,
      type: "LIKE",
      post: posts[0],
    },
    {
      user: primary,
      creator: users.mikecodes,
      type: "LIKE",
      post: posts[0],
    },
    {
      user: primary,
      creator: users.jesswrites,
      type: "COMMENT",
      post: posts[0],
      comment: comments[2],
    },
    {
      user: primary,
      creator: users.alexdev,
      type: "COMMENT",
      post: posts[0],
      comment: comments[0],
    },
    {
      user: primary,
      creator: users.alexdev,
      type: "FOLLOW",
    },
    {
      user: primary,
      creator: users.jesswrites,
      type: "FOLLOW",
    },
    {
      user: users.alexdev,
      creator: primary,
      type: "LIKE",
      post: posts[1],
    },
    {
      user: users.mikecodes,
      creator: primary,
      type: "FOLLOW",
    },
    {
      user: users.alexdev,
      creator: users.mikecodes,
      type: "COMMENT",
      post: posts[8],
      comment: comments[6],
    },
    {
      user: users.sarahjpg,
      creator: users.jesswrites,
      type: "FOLLOW",
    },
  ];

  for (let i = 0; i < notificationData.length; i++) {
    const item = notificationData[i];

    const existing = await prisma.notification.findFirst({
      where: {
        userId: item.user.id,
        creatorId: item.creator.id,
        type: item.type,
        postId: item.post?.id || null,
        commentId: item.comment?.id || null,
      },
    });

    if (!existing) {
      await prisma.notification.create({
        data: {
          userId: item.user.id,
          creatorId: item.creator.id,
          type: item.type,
          postId: item.post?.id || null,
          commentId: item.comment?.id || null,
          read: i % 3 === 0,
        },
      });
    }
  }

  console.log("✅ Notifications created");

  console.log("\n🎉 Database successfully seeded!");
  console.log({
    users: allUsers.length,
    posts: posts.length,
    follows: followPairs.length,
    likes: likePairs.length,
    comments: comments.length,
    notifications: notificationData.length,
  });
}

main()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
