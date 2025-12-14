import { Elysia, t } from "elysia";
import { cors } from "@elysiajs/cors";
import { db } from "./db";
import { nodes } from "./db/schema";
import { eq, like, sql } from "drizzle-orm";
import { buildTree } from "./utils/tree";

async function getPathToRoot(db: any, targetId: number) {
	const pathQuery = sql`
        WITH RECURSIVE path_cte AS (
            -- Anchor Member: Select node target
            SELECT
                id,
                name,
                "parentId",
                1 AS level
            FROM ${nodes}
            WHERE id = ${targetId}

            UNION ALL

            -- Recursive Member: Select parent node
            SELECT
                p.id,
                p.name,
                p."parentId",
                c.level + 1 AS level
            FROM ${nodes} AS p
            JOIN path_cte AS c ON p.id = c."parentId"
        )
        SELECT
            id,
            name
        FROM path_cte
        ORDER BY level DESC; -- Mengurutkan dari Root (level tertinggi) ke Target (level terendah)
    `;

	return await db.execute(pathQuery);
}

const app = new Elysia()
	.use(cors())
	.decorate("db", db)

	.get("/folders", async ({ db }) => {
		const allNodes = await db.select().from(nodes);
		return buildTree(allNodes);
	})

	.get(
		"/folders/search",
		async ({ db, query: { name } }) => {
			if (!name) {
				return { code: 400, msg: "Query parameter 'name' is required" };
			}

			const target = await db.query.nodes.findFirst({
				where: like(nodes.name, `%${name}%`),
			});

			if (!target)
				return { code: 404, msg: `Node with name '${name}' not found` };

			const rawPath = await getPathToRoot(db, target.id);

			const path = rawPath.map((node: any) => ({
				id: node.id,
				name: node.name,
			}));

			return {
				targetId: target.id,
				targetName: target.name,
				path,
			};
		},
		{
			query: t.Object({
				name: t.String({
					description: "Nama node (folder/doc/img) yang akan dicari",
				}),
			}),
		}
	)
	.listen(3000);

console.log(
	`🦊 Explorer Backend is running at ${app.server?.hostname}:${app.server?.port}`
);
