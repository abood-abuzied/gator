import { XMLParser } from "fast-xml-parser";

export type RSSItem = {
  title: string;
  link: string;
  description: string;
  pubDate: string;
};

export type RSSFeed = {
  title: string;
  link: string;
  description: string;
  items: RSSItem[];
};

export async function fetchFeed(feedURL: string): Promise<RSSFeed> {
  try {
    const res = await fetch(feedURL, {
      headers: {
        "User-Agent": "gator",
      },
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const xml = await res.text();

    const parser = new XMLParser();
    const data = parser.parse(xml);

    if (!data.rss || !data.rss.channel) {
      throw new Error("Invalid RSS feed");
    }

    const channel = data.rss.channel;

    let items: any[] = [];

    if (channel.item) {
      items = Array.isArray(channel.item) ? channel.item : [channel.item];
    }

    const parsedItems: RSSItem[] = [];

    for (const item of items) {
      if (!item.title || !item.link) continue;

      parsedItems.push({
        title: item.title,
        link: item.link,
        description: item.description ?? "",
        pubDate: item.pubDate ?? "",
      });
    }

    return {
      title: channel.title,
      link: channel.link,
      description: channel.description,
      items: parsedItems,
    };
  } catch (err) {
    console.error("Feed fetch error:", err);
    throw err;
  }
}