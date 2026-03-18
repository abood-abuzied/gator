# Gator CLI

Gator is a command-line RSS feed aggregator written in TypeScript. It allows users to register, login, follow RSS feeds, fetch posts, and browse them directly from the terminal.

---

## Requirements

- Node.js (v18+ recommended)
- PostgreSQL (local or remote)
- npm
- Git (for cloning and version control)

---

## Setup

1. **Clone the repository:**

```bash
git clone https://github.com/<your-username>/gator.git
cd gator


nstall dependencies:

npm install

Create and configure your database:

Create a PostgreSQL database, for example:

CREATE DATABASE gator;

Update drizzle.config.ts with your database credentials:

import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./src/migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: "postgres://<username>:<password>@localhost:5432/gator",
  },
});

Run migrations:

npx drizzle-kit migrate
Running the CLI

Start the CLI with:

npm start -- <command> [args]
Example Commands

Register a new user:

npm start -- register alice

Login as a user:

npm start -- login alice

Add a feed (must be logged in):

npm start -- addfeed "Hacker News" "https://news.ycombinator.com/rss"

Follow a feed:

npm start -- follow "https://news.ycombinator.com/rss"

Unfollow a feed:

npm start -- unfollow "https://news.ycombinator.com/rss"

Aggregate feeds every 30 seconds:

npm start -- agg 30s

Browse latest posts (optional limit, default 2):

npm start -- browse 5

List feeds you follow:

npm start -- following

List all users:

npm start -- users
Notes

You must be logged in to follow/unfollow feeds, add feeds, and browse posts.

Aggregation (agg) runs continuously until you press Ctrl+C.

The CLI stores all posts in the database and keeps track of when feeds were last fetched.

License

MIT


---

If you want, I can also draft a **shorter “quick start” version** that’s even more beginner-friendly for people cloning your repo.  

Do you want me to do that?