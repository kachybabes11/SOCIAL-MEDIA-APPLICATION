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

export async function getDbUserId(){
  const { userId: clerkId } = await auth();
  if(!clerkId) throw new Error("Unauthorized")

    const user = await getUserByClerkId(clerkId);

    if(!user) throw new Error("User not found!")

    return user.id  
}

export async function getRandomUsers(){
  try{
    const userId = await getDbUserId()

    const randomUsers = await prisma.user.findMany({
      where: {
        AND: [
          {
            NOT: {id:userId}},
          {
            NOT: {
              followers: {
                some: {
                  followerId: userId
                }
              }
            }
          }
        ]
      },
      select: {
        id: true,
        name: true,
        username: true,
        image: true,
        _count: {
          select: {
            followers: true
          }
        }

      },
      take: 5
    })

    return randomUsers
  }catch(error){
    console.error("Cannot generate who to follow")
    return {success: false, message: "Error in random users function", error}
  }
}

export async function toggleFollow(targetUserId:string){
  try{
    const userId = await getDbUserId();

    if(userId === targetUserId) throw new Error("You cannot follow yourself")

      if(!userId) return null

    const existingFollow = await prisma.follows.findUnique({
      where: {
        followerId_followingId: {
          followerId: userId,
          followingId: targetUserId
        }
      }
    })

    if(existingFollow){
      await prisma.follows.delete({
        where: {
          followerId_followingId: {
            followerId: userId,
            followingId: targetUserId,
          },
        },
      });
    }else{
      await prisma.$transaction([
        prisma.follows.create({
          data: {
            followerId: userId,
            followingId: targetUserId,
          },
        }),

        prisma.notification.create({
          data: {
            type: "FOLLOW",
            creatorId: userId,
            userId: targetUserId,
          },
        }),
      ]);
    }

    return {success: true}
    }catch(error){
      console.log("Error in toggleFollow", error)
      return{success: false, message: "Error in toggleFollow"}
  }
}