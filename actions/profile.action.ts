"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getDbUserId } from "./user.action";

const postInclude = {
  author: {
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
    },
  },
  comments: {
    include: {
      author: {
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
        },
      },
    },
    orderBy: {
      createdAt: "asc" as const,
    },
  },
  likes: {
    select: {
      userId: true,
    },
  },
  _count: {
    select: {
      likes: true,
      comments: true,
    },
  },
};

export async function getProfileByUsername(username: string) {
  return prisma.user.findUnique({
    where: { username },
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

export async function getUserPosts(userId: string) {
  return prisma.post.findMany({
    where: { authorId: userId },
    orderBy: { createdAt: "desc" },
    include: postInclude,
  });
}

export async function getUserLikedPosts(userId: string) {
  return prisma.post.findMany({
    where: {
      likes: {
        some: { userId },
      },
    },
    orderBy: { createdAt: "desc" },
    include: postInclude,
  });
}

export async function isFollowing(targetUserId: string) {
  const { userId: clerkId } = await auth();
  if (!clerkId) return false;

  const user = await prisma.user.findUnique({
    where: { clerkId },
    select: { id: true },
  });
  if (!user) return false;

  const follow = await prisma.follows.findUnique({
    where: {
      followerId_followingId: {
        followerId: user.id,
        followingId: targetUserId,
      },
    },
    select: { followerId: true },
  });

  return Boolean(follow);
}

export async function updateProfile(formData: FormData) {
  try {
    const userId = await getDbUserId();
    const name = formData.get("name")?.toString().trim() || null;
    const bio = formData.get("bio")?.toString().trim() || null;
    const location = formData.get("location")?.toString().trim() || null;
    const website = formData.get("website")?.toString().trim() || null;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { name, bio, location, website },
      select: { username: true },
    });

    revalidatePath(`/profile/${user.username}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to update profile", error);
    return { success: false, error: "Failed to update profile" };
  }
}