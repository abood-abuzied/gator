import { db } from "..";
import { posts } from "../schema";

export async function createPost(
  title: string,
  url: string,
  description: string,
  publishedAt: Date | null,
  feedId: string
) {
  try {
    const [post] = await db
      .insert(posts)
      .values({
        title,
        url,
        description,
        publishedAt,
        feedId,
      })
      .returning();

    return post;
  } catch {
    // ignore duplicate URLs
    return null;
  }
}
import {  feedFollows } from "../schema";
import { eq, desc } from "drizzle-orm";

export async function getPostsForUser(userId: string, limit: number) {
  const result = await db
    .select({
      title: posts.title,
      url: posts.url,
      description: posts.description,
      publishedAt: posts.publishedAt,
    })
    .from(posts)
    .innerJoin(feedFollows, eq(posts.feedId, feedFollows.feedId))
    .where(eq(feedFollows.userId, userId))
    .orderBy(desc(posts.publishedAt))
    .limit(limit);

  return result;
}