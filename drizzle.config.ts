import { defineConfig } from "drizzle-kit";

export default defineConfig({
	schema: "./src/db/schema.ts", // Point to your schema file
	out: "./drizzle", // Where to save migration files (optional for push)
	dialect: "postgresql",
	dbCredentials: {
		url:
			process.env.DATABASE_URL ||
			"postgres://postgres:password@localhost:5432/winex_db",
	},
});
