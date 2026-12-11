"use server"

import prisma from "@/lib/prisma";
import { getDbUserId } from "./user.action";
import { revalidatePath } from 'next/cache';

export async function createPost(content:string, imageUrl:string){
    try{
        const userId = await getDbUserId();

        if(!userId) return null

        const post = await prisma.post.create({
            data: {
                content,
                image:imageUrl,
                authorId:userId
            }
        })

        revalidatePath("/")
        return {success:true, post}
    }catch(error){
        console.error("Failed to create post", error)
        return {success: false, error:"Failed to create post"}
    }
}

export async function getPosts(){
    try{
        const posts = await prisma.post.findMany({
            orderBy:{
                createdAt: "desc"
            },
            include: {
                author: {
                    select:{
                        id: true,
                        name: true,
                        username: true,
                        image: true
                    }
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                name: true,
                                username: true,
                                image: true

                            }

                        }
                    },
                    orderBy: {
                        createdAt: "asc"
                    }
                },
                likes: {
                    select: {
                        userId: true
                    }
                },
                _count: {
                    select: {
                        likes: true,
                        comments: true
                    }
                }
            }
        });

        return posts
    }catch(error){
        console.error("Error getting posts", error)
        throw new Error("Failed to get posts")
    }
}

export async function createComment(postId: string, content: string) {
    try {
        const userId = await getDbUserId();
        const trimmedContent = content.trim();

        if (!trimmedContent) {
            return { success: false, error: "Comment cannot be empty" };
        }

        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { authorId: true },
        });

        if (!post) {
            return { success: false, error: "Post not found" };
        }

        await prisma.$transaction(async (transaction) => {
            const comment = await transaction.comment.create({
                data: {
                    content: trimmedContent,
                    authorId: userId,
                    postId,
                },
            });

            if (post.authorId !== userId) {
                await transaction.notification.create({
                    data: {
                        type: "COMMENT",
                        creatorId: userId,
                        userId: post.authorId,
                        postId,
                        commentId: comment.id,
                    },
                });
            }
        });

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to create comment", error);
        return { success: false, error: "Failed to create comment" };
    }
}

export async function deletePost(postId: string) {
    try {
        const userId = await getDbUserId();
        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { authorId: true },
        });

        if (!post) {
            return { success: false, error: "Post not found" };
        }

        if (post.authorId !== userId) {
            return { success: false, error: "You cannot delete this post" };
        }

        await prisma.post.delete({
            where: { id: postId },
        });

        revalidatePath("/");
        return { success: true };
    } catch (error) {
        console.error("Failed to delete post", error);
        return { success: false, error: "Failed to delete post" };
    }
}

export async function toggleLike(postId: string){
    try{
        const userId = await getDbUserId();
        if(!userId) {
            return { success: false, error: "Unauthorized" };
        }

        const post = await prisma.post.findUnique({
            where: { id: postId },
            select: { authorId: true },
        });

        if(!post) {
            return { success: false, error: "Post not found" };
        }

        const existingLike = await prisma.like.findUnique({
            where: {
                userId_postId: {
                    userId,
                    postId,
                },
            },
        });

        if(existingLike) {
            await prisma.$transaction([
                prisma.like.delete({
                    where: {
                        userId_postId: {
                            userId,
                            postId,
                        },
                    },
                }),
                prisma.notification.deleteMany({
                    where: {
                        type: "LIKE",
                        creatorId: userId,
                        postId,
                    },
                }),
            ]);

            revalidatePath("/");
            return { success: true, liked: false };
        }

        await prisma.$transaction([
            prisma.like.create({
                data: {
                    userId,
                    postId,
                },
            }),
            ...(post.authorId !== userId
                ? [
                    prisma.notification.create({
                        data: {
                            type: "LIKE",
                            creatorId: userId,
                            userId: post.authorId,
                            postId,
                        },
                    }),
                ]
                : []),
        ]);

        revalidatePath("/");
        return { success: true, liked: true };
    }catch(error){
        console.error("Failed to toggle like", error);
        return { success: false, error: "Failed to toggle like" };
    }
}