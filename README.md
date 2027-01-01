<div align="center">

<img src="https://i.imgur.com/ugzrV7e.png" alt="Discord Bot Template" width="160">

<h1>Discord Bot Template</h1>

<p>A Discord.js starter that compiles your whole bot into one executable with Bun.</p>

<p>
  <img src="https://img.shields.io/badge/Bun-1.5-000000?style=flat-square&logo=bun&logoColor=white" alt="Bun 1.5">
  <img src="https://img.shields.io/badge/Discord.js-14-5865F2?style=flat-square&logo=discord&logoColor=white" alt="Discord.js 14">
  <img src="https://img.shields.io/badge/TypeScript-7.1-007ACC?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 7.1">
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-Source_Available-blue?style=flat-square" alt="Source-available license"></a>
</p>

</div>

---

## Overview

This is a starting point for Discord bots written in TypeScript. You add a file for each command, button, modal, event or scheduled job, and the template finds it, registers it and handles its errors. The same code runs from source while you develop and as a single executable when you deploy.

Most bot starters leave you with a folder of source code, a runtime and `node_modules` to keep in sync on the server. This one uses Bun's ahead-of-time compiler, so a server only needs one file and its settings. Databases are optional modules: one that you never import is never connected to and never ends up in the executable.

## Features

- **Single executable**: Commands, events, dependencies and the Bun runtime ship in one file for Windows, macOS or Linux.
- **Automatic loading**: Files in `src/interactables`, `src/events` and `src/jobs` are found without a registration list, including inside the executable.
- **Guards**: Reusable checks for cooldowns, roles, permissions and channels run before a command.
- **Subcommand routing**: Subcommands and groups map to handlers in the command's config.
- **Scheduled jobs**: Cron expressions run tasks inside the bot without a system scheduler.
- **Optional databases**: Redis, SQL and MongoDB modules are ready to import when you need them.
- **Command deployment**: A built-in command line registers, clears and compares slash commands.
- **One toolchain**: Bun runs, tests, type checks, lints and formats the project.

## Table of Contents

- [Quick Start](#quick-start)
- [How It Works](#how-it-works)
- [Architecture](#architecture)
- [Installation](#installation)
- [Usage](#usage)
- [Building Executables](#building-executables)
- [Databases](#databases)
- [Configuration](#configuration)
- [Project Structure](#project-structure)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

## Quick Start

You need [Bun](https://bun.sh) 1.5 or later and a bot token from the [Discord Developer Portal](https://discord.com/developers/applications).

```bash
git clone https://github.com/0neShot101/discord-bot-template.git && cd discord-bot-template
bun install && cp .env.example .env
bun dev
```

Fill in the three `DISCORD_` values in `.env` before the last command. The terminal shows how many commands, interactions, events and jobs were loaded, then `Logged in as` with your bot's name. Type `/ping` in your development server to try it.

The default intents in `src/utils/constants.ts` include Message Content, so the bot can read message text. Turn it on under **Bot** in the Developer Portal, or remove it from that file. To listen for members joining or leaving, add `GatewayIntentBits.GuildMembers` there and turn on Server Members in the portal.

## How It Works

`src/index.ts` starts the bot when it gets no arguments and the command line otherwise. On startup the bot checks its environment variables, loads every handler, registers slash commands if that is enabled, and logs in.

The loaders in `src/handlers` use `import.meta.glob`. Bun resolves it from disk when you run the source, and embeds the matching files when it compiles. That is why new files need no registration in either mode.

| Situation | What happens |
| --- | --- |
| A required variable is missing in development | The bot creates `.env` from the template, opens it in an editor and exits |
| A required variable is missing in production | The bot logs the problem and exits with code 1 |
| A handler file fails to load | The error is logged and the other files still load |
| A guard denies an interaction | The user gets a private reply and the handler does not run |
| A handler throws | The full error is logged and the user gets a generic private reply, unless `onError` is set |
| The process gets `SIGINT` or `SIGTERM` | The bot disconnects, closes the databases you imported and exits |

## Architecture

```mermaid
graph TD
    A[src/index.ts] -->|no arguments| B[src/bot.ts]
    A -->|commands| C[src/cli]
    B --> D[Client]
    D --> E[Loaders in src/handlers]
    E --> F[Commands and interactions]
    E --> G[Events]
    E --> H[Jobs]
    G -->|interactionCreate| F
    F --> I[Guards]
    I --> J[Your handler]
    C --> K[Discord REST API]
    D --> K
```

## Installation

**Prerequisites**

- Bun 1.5 or later: `curl -fsSL https://bun.sh/install | bash`, or `powershell -c "irm bun.sh/install.ps1 | iex"` on Windows
- A Discord application with a bot token
- A Discord server for development

**Clone and install**

```bash
git clone https://github.com/0neShot101/discord-bot-template.git
cd discord-bot-template
bun install
```

**Set up the environment**

```bash
cp .env.example .env
```

Set `DISCORD_TOKEN`, `DISCORD_CLIENT_ID` and `DISCORD_DEVELOPMENT_GUILD_ID`. [Configuration](#configuration) lists every variable.

**Verify**

```bash
bun test
bun run commands --help
```

## Usage

### Slash commands

Create a file in `src/interactables/commands`:

```ts
import { guildOnly } from '@guards/channel';
import { cooldown } from '@guards/cooldown';
import { Command } from '@structures/Command';
import { replyPrivately } from '@utils/replies';

/** Rolls a die. */
export const RollCommand = new Command({
  'builder': builder => builder.setName('roll').setDescription('Roll a die'),
  'guards': [guildOnly, cooldown(3)],
}).run(interaction => replyPrivately(interaction, `You rolled ${Math.ceil(Math.random() * 6)}`));
```

For subcommands, add a `subcommands` object keyed by name. `src/interactables/commands/example.ts` shows all of them.

### Buttons, menus, modals and autocomplete

Create a file in `buttons`, `selectMenus`, `modals` or `dropdowns`. The custom ID can be a string, a pattern or a function:

```ts
import { Interaction } from '@structures/Interaction';
import { replyPrivately } from '@utils/replies';

/** Closes a ticket. */
export const CloseButton = new Interaction({
  'type': 'button',
  'customId': /^close_\d+$/,
}).run(interaction => replyPrivately(interaction, 'Ticket closed.'));
```

### Scheduled jobs

Create a file in `src/jobs`. Jobs start once the bot is online, and a run never overlaps the previous one:

```ts
import { Job } from '@structures/Job';
import { logger } from '@utils/logger';

/** Logs the server count every morning. */
export const report = new Job('report', '0 9 * * *', { 'tz': 'America/New_York' }).run(client => {
  logger.info({ 'guilds': client.guilds.cache.size }, 'Daily report');
});
```

### What you can export

| Class | Folder | Runs when |
| --- | --- | --- |
| `Command` | `src/interactables/commands` | A user runs a slash command |
| `ContextMenuCommand` | `src/interactables/contextMenus` | A user picks it from a right-click menu |
| `Interaction` | `src/interactables/{buttons,selectMenus,modals,dropdowns}` | A component with a matching custom ID is used |
| `Event` | `src/events` | Discord.js emits the event |
| `Job` | `src/jobs` | Its cron schedule is due |

### Registering commands

In development, commands register to your development server on startup. In production you register them yourself. An unchanged set of commands is skipped.

| Command | Purpose |
| --- | --- |
| `bun run commands deploy` | Registers the commands in the scope for `NODE_ENV` |
| `bun run commands clear` | Removes every registered command |
| `bun run commands list` | Compares local commands with the registered ones |

Add `--global` or `--guild` to choose the scope, and `--force` to deploy unchanged commands. In an executable, replace `bun run commands` with `./discord-bot commands`.

## Building Executables

```bash
bun run build
```

This compiles the bot to machine code at `dist/discord-bot`, or `dist/discord-bot.exe` on Windows. Copy that file to the server, put a `.env` in the folder you run it from, and start it:

```bash
./discord-bot commands deploy
./discord-bot
```

An executable runs on one operating system, and Bun can only compile to machine code for the system it runs on. There are two ways to get the others:

| Method | Output | Use it for |
| --- | --- | --- |
| GitHub Actions, in `.github/workflows/build.yml` | Machine code for Linux x64, Windows x64 and macOS arm64, as downloadable artifacts | Releases |
| `bun run build:linux`, `build:macos` or `build:windows` | Bundled JavaScript with bytecode, built from any system | Quick builds from one machine |

Three things to know before you deploy:

- Bun's ahead-of-time compiler is experimental. If a build misbehaves, add `--no-aot` to the `build` script.
- Warnings about `pino` and `thread-stream` are expected. They concern log workers that this template does not use.
- macOS blocks downloaded executables that are not signed. Follow Bun's [code signing guide](https://bun.com/docs/guides/runtime/codesign-macos-executable) before you distribute one.

## Databases

No database is connected by default. Import a module from `src/services/database` where you need it and set its variables:

| Module | Export | Variables | Driver |
| --- | --- | --- | --- |
| `@services/database/redis` | `redis` | `REDIS_URL` | Built into Bun |
| `@services/database/sql` | `sql` | `DATABASE_URL` | Built into Bun, for PostgreSQL, MySQL, MariaDB and SQLite |
| `@services/database/mongodb` | `mongodb`, `client` | `MONGODB_URI`, `MONGODB_DB_NAME` | The `mongodb` package |

```ts
import { sql } from '@services/database/sql';

const [ticket] = await sql`SELECT * FROM tickets WHERE id = ${ticketId}`;
```

Each module connects on first use and closes on shutdown. If its variable is missing, the file that imports it fails to load and the log names the variable. Delete the modules you do not want. For MongoDB, also run `bun remove mongodb`.

## Configuration

Variables come from the environment or from `.env` in the working directory. An empty value counts as unset.

| Variable | Default | Purpose |
| --- | --- | --- |
| `DISCORD_TOKEN` | Required | The bot token from the Developer Portal |
| `DISCORD_CLIENT_ID` | Required | The application ID that commands are registered for |
| `DISCORD_DEVELOPMENT_GUILD_ID` | Required | The server that receives commands in the guild scope |
| `NODE_ENV` | `development` | Selects the command scope and log output. In `production`, logs also go to `logs/app.log` and `logs/error.log` |
| `LOG_LEVEL` | `debug`, or `info` in production | The lowest level to log: `trace`, `debug`, `info`, `warn`, `error` or `fatal` |
| `AUTO_REGISTER_COMMANDS` | `true`, or `false` in production | Whether commands are registered on startup |
| `REDIS_URL` | Unset | The Redis server. Required by the Redis module |
| `DATABASE_URL` | Unset | The SQL database. Required by the SQL module |
| `MONGODB_URI` | Unset | The MongoDB server. Required by the MongoDB module |
| `MONGODB_DB_NAME` | Unset | The MongoDB database. Required by the MongoDB module |

## Project Structure

```
.
├── .github/workflows/build.yml   # Checks, then builds an executable per system
├── bunfig.toml                   # Lint rules and import order
├── src
│   ├── index.ts                  # Entry point for the bot and the command line
│   ├── bot.ts                    # Startup and signal handlers
│   ├── client.ts                 # Shared Discord client
│   ├── cli                       # Command registration
│   ├── events                    # Discord event listeners
│   ├── guards                    # Checks that run before a command
│   ├── handlers                  # Loaders
│   ├── interactables             # Commands, buttons, menus and modals
│   ├── jobs                      # Scheduled jobs
│   ├── services/database         # Optional database modules
│   ├── structures                # Classes you build handlers with
│   ├── types                     # Type declarations
│   └── utils                     # Logging, environment and replies
├── tests                         # Tests for bun test
└── tools/oxlint/anti-slop        # Lint rules against low-evidence TypeScript
```

## Development

| Script | Purpose |
| --- | --- |
| `bun dev` | Runs the bot and restarts it when a file changes |
| `bun start` | Runs the bot from source |
| `bun run commands` | Runs the command line |
| `bun run build` | Compiles an executable for this system |
| `bun run build:linux`, `build:macos`, `build:windows` | Builds an executable for another system |
| `bun test` | Runs the tests |
| `bun run typecheck` | Type checks the project |
| `bun run lint` | Lints the project, including the anti-slop rules |
| `bun run format` | Formats the project and sorts imports |
| `bun run format:check` | Reports files that need formatting |

VS Code snippets in `.vscode` create commands, components, events, guards and jobs. Type a prefix such as `command`, `button` or `job` in a TypeScript file.

## Contributing

Report bugs and suggest changes in [GitHub issues](https://github.com/0neShot101/discord-bot-template/issues). For a pull request, run `bun run format`, `bun run lint`, `bun run typecheck` and `bun test` first. The same checks run in GitHub Actions.

## License

[Source-available](./LICENSE) &copy; Andrew. Free for non-commercial use with attribution. Commercial use needs a separate license.
