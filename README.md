# Elysia with Bun runtime

## Getting Started

```bash
bun install
```

## Development

To start the development server run:

```bash
bun run dev
```

## Setup DB

- First u need to add .env file

```bash
DATABASE_URL="postgres://postgres:[password]@[ip/host]:[port]/[db_name]"
```

- Run this command to create table automaticly

```bash
bunx drizzle-kit push
```

- Run this command to seed table automaticly

```bash
bun run ./external/seed.ts
```

Open http://localhost:3000/ with your browser to see the result.
