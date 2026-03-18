import {
  CommandsRegistry,
  registerCommand,
  runCommand,
  handlerLogin,
  handlerRegister,
  handlerReset,
  handlerUsers,
  handlerAddFeed,
  handlerFeeds,
  handlerFollowing,
  handlerFollow,
  middlewareLoggedIn,
  handlerUnfollow,
  handlerAgg,
  handlerBrowse,
} from "./commands";

async function main() {
  const registry: CommandsRegistry = {};

  // Register commands
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerUsers);
  registerCommand(registry, "feeds", handlerFeeds);

  // Commands that require login
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
registerCommand(registry, "agg", handlerAgg);
registerCommand(registry, "browse", middlewareLoggedIn(handlerBrowse));
  // CLI arguments
  const args = process.argv.slice(2);

  if (args.length < 1) {
    console.error("No command provided.");
    process.exit(1);
  }

  const cmdName = args[0];
  const cmdArgs = args.slice(1);

  try {
    await runCommand(registry, cmdName, ...cmdArgs);
  } catch (err) {
    if (err instanceof Error) {
      console.error(err.message);
    } else {
      console.error("Unknown error occurred.");
    }
    process.exit(1);
  }

  process.exit(0);
}

main();