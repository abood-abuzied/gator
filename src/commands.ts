import { readConfig, setUser } from "./config";
import { Feed, users } from "./lib/db/schema";

import {
  getFeedByUrl,
  createFeedFollow,
  getFeedFollowsForUser,
  deleteFeedFollow,
} from "./lib/db/queries/feedFollows";

import {
  createUser,
  getAllUsers,
  getUserByName,
  resetUsers,
} from "./lib/db/queries/users";

import { createFeed, getAllFeedsWithUsers } from "./lib/db/queries/feeds";
import { fetchFeed } from "./rss";

export type CommandHandler = (
  cmdName: string,
  ...args: string[]
) => Promise<void>;

export type CommandsRegistry = {
  [cmdName: string]: CommandHandler;
};

export type User = typeof users.$inferSelect;

export type UserCommandHandler = (
  cmdName: string,
  user: User,
  ...args: string[]
) => Promise<void>;


// Middleware
export const middlewareLoggedIn =
  (handler: UserCommandHandler): CommandHandler =>
  async (cmdName: string, ...args: string[]) => {
    const config = readConfig();

    if (!config.currentUserName) {
      throw new Error("No user currently logged in");
    }

    const user = await getUserByName(config.currentUserName);

    if (!user) {
      throw new Error(`User ${config.currentUserName} not found`);
    }

    await handler(cmdName, user, ...args);
  };


// Command system
export async function registerCommand(
  registry: CommandsRegistry,
  cmdName: string,
  handler: CommandHandler
) {
  registry[cmdName] = handler;
}

export async function runCommand(
  registry: CommandsRegistry,
  cmdName: string,
  ...args: string[]
) {
  const handler = registry[cmdName];

  if (!handler) {
    throw new Error(`Unknown command: ${cmdName}`);
  }

  await handler(cmdName, ...args);
}


// Login
export async function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error("login command requires exactly one argument: username");
  }

  const username = args[0];

  const user = await getUserByName(username);

  if (!user) {
    throw new Error("User does not exist");
  }

  setUser(username);

  console.log(`Logged in as ${username}`);
}


// Register
export async function handlerRegister(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error("register command requires a username");
  }

  const username = args[0];

  const existing = await getUserByName(username);

  if (existing) {
    throw new Error("User already exists");
  }

  const user = await createUser(username);

  setUser(username);

  console.log("User created!");
  console.log(user);
}


// Reset
export async function handlerReset(cmdName: string) {
  await resetUsers();
}


// Users
export async function handlerUsers(cmdName: string) {
  const users = await getAllUsers();
  const config = readConfig();

  for (const user of users) {
    if (user.name === config.currentUserName) {
      console.log(`* ${user.name} (current)`);
    } else {
      console.log(`* ${user.name}`);
    }
  }
}


// Agg


// Feed printer
export function printFeed(feed: Feed, user: User) {
  console.log("Feed added:");
  console.log(`ID: ${feed.id}`);
  console.log(`Name: ${feed.name}`);
  console.log(`URL: ${feed.url}`);
  console.log(`User: ${user.name}`);
}


// Add Feed (uses middleware)
export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 2) {
    throw new Error("addfeed requires name and url");
  }

  const [name, url] = args;

  const feed = await createFeed(name, url, user.id);

  const follow = await createFeedFollow(user.id, feed.id);

  printFeed(feed, user);

  console.log(`${follow.userName} is now following ${follow.feedName}`);
}


// List Feeds
export async function handlerFeeds(cmdName: string) {
  const feeds = await getAllFeedsWithUsers();

  if (feeds.length === 0) {
    console.log("No feeds found.");
    return;
  }

  for (const feed of feeds) {
    console.log(`Feed Name: ${feed.feedName}`);
    console.log(`Feed URL: ${feed.feedUrl}`);
    console.log(`Added by User: ${feed.userName}`);
    console.log("------");
  }
}


// Follow
export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
) {
  if (args.length !== 1) {
    throw new Error("follow requires a feed URL");
  }

  const url = args[0];

  const feed = await getFeedByUrl(url);

  if (!feed) {
    throw new Error("Feed not found");
  }

  const follow = await createFeedFollow(user.id, feed.id);

  console.log(`${follow.userName} is now following ${follow.feedName}`);
}


// Following
export async function handlerFollowing(
  cmdName: string,
  user: User
) {
  const follows = await getFeedFollowsForUser(user.id);

  for (const follow of follows) {
    console.log(`* ${follow.feedName}`);
  }
}

export const handlerUnfollow: UserCommandHandler = async (
  cmdName,
  user,
  ...args
) => {
  if (args.length !== 1) {
    throw new Error("unfollow requires a feed URL");
  }

  const url = args[0];

  const feed = await getFeedByUrl(url);
  if (!feed) throw new Error("Feed not found");

  await deleteFeedFollow(user.id, feed.id);

  console.log(`${user.name} has unfollowed ${feed.name}`);
};

import { getNextFeedToFetch, markFeedFetched } from "./lib/db/queries/feeds";


import { createPost } from "./lib/db/queries/posts";

export async function scrapeFeeds() {
  const feed = await getNextFeedToFetch();

  if (!feed) {
    console.log("No feeds found.");
    return;
  }

  console.log(`Fetching feed: ${feed.name}`);

  const rss = await fetchFeed(feed.url as string);

  await markFeedFetched(feed.id as string);

  for (const item of rss.items) {
    const published = item.pubDate ? new Date(item.pubDate) : null;

    await createPost(
      item.title,
      item.link,
      item.description,
      published,
      feed.id as string
    );
  }
}
export function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);

  if (!match) {
    throw new Error("Invalid duration");
  }

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    default:
      throw new Error("Invalid duration unit");
  }
}
export async function handlerAgg(cmdName: string, ...args: string[]) {
  if (args.length !== 1) {
    throw new Error("agg requires a duration argument");
  }

  const timeBetweenRequests = parseDuration(args[0]);

  console.log(`Collecting feeds every ${args[0]}`);

  const handleError = (err: unknown) => {
    if (err instanceof Error) {
      console.error(err.message);
    } else {
      console.error("Unknown error");
    }
  };

  await scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeBetweenRequests);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}


import { getPostsForUser } from "./lib/db/queries/posts";

export const handlerBrowse: UserCommandHandler = async (
  cmdName,
  user,
  ...args
) => {
  let limit = 2;

  if (args.length === 1) {
    limit = parseInt(args[0]);
  }

  const posts = await getPostsForUser(user.id, limit);

  for (const post of posts) {
    console.log("------");
    console.log(post.title);
    console.log(post.url);

    if (post.description) {
      console.log(post.description);
    }

    if (post.publishedAt) {
      console.log(post.publishedAt);
    }
  }
};