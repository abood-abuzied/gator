import { db } from "..";
import { feeds, users } from "../schema";
import { eq } from "drizzle-orm";
import { sql } from "drizzle-orm";
export async function createFeed(name: string, url: string, userId: string) {
  const [feed] = await db
    .insert(feeds)
    .values({
      name,
      url,
      userId,
    })
    .returning();

  return feed;
}
export async function getAllFeedsWithUsers() {
  
  const result = await db
    .select({
      feedId: feeds.id,
      feedName: feeds.name,
      feedUrl: feeds.url,
      userName: users.name,
    })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id));

  return result;
}
export async function markFeedFetched(feedId: string) {
  await db
    .update(feeds)
    .set({
      last_fetched_at: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(feeds.id, feedId));
}
export async function getNextFeedToFetch() {
  const result = await db.execute(sql`
    SELECT * FROM feeds
    ORDER BY last_fetched_at ASC NULLS FIRST
    LIMIT 1
  `);

  return result[0];
}