"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export async function syncUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  if (!user) return null;

  const email =
    user.primaryEmailAddress?.emailAddress ??
    user.emailAddresses[0]?.emailAddress;

  if (!email) {
    throw new Error(`Clerk user ${userId} does not have an email address.`);
  }

  const name = [user.firstName, user.lastName].filter(Boolean).join(" ") || null;
  const username = user.username ?? userId;

  return prisma.user.upsert({
    where: { clerkId: userId },
    create: {
      clerkId: userId,
      email,
      username,
      name,
      image: user.imageUrl,
    },
    update: {
      email,
      username,
      name,
      image: user.imageUrl,
    },
  });
}

export async function getUserByClerkId(clerkId: string) {
  const { userId } = await auth();
  if (!userId || userId !== clerkId) return null;

  return prisma.user.findUnique({
    where: { clerkId },
    include: {
      _count: {
        select: {
          followers: true,
          following: true,
          posts: true,
        },
      },
    },
  });
}