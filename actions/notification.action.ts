"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getDbUserId } from "./user.action";

export async function getNotifications() {
    const userId = await getDbUserId();

    return prisma.notification.findMany({
        where: { userId },
        include: {
            creator: {
                select: {
                    id: true,
                    name: true,
                    username: true,
                    image: true,
                },
            },
            post: {
                select: {
                    id: true,
                    content: true,
                    image: true,
                },
            },
            comment: {
                select: {
                    id: true,
                    content: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });
}

export async function markNotificationsAsRead(notificationIds: string[]) {
    const userId = await getDbUserId();

    if (notificationIds.length === 0) return;

    await prisma.notification.updateMany({
        where: {
            id: {
                in: notificationIds,
            },
            userId,
        },
        data: {
            read: true,
        },
    });

    revalidatePath("/notifications");
}