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
				parent_id,
				1 AS level
			FROM ${nodes}
			WHERE id = ${targetId}

            UNION ALL

            -- Recursive Member: Select parent node
			SELECT
				p.id,
				p.name,
				p.parent_id,
				c.level + 1 AS level
			FROM ${nodes} AS p
			JOIN path_cte AS c ON p.id = c.parent_id
        )
        SELECT
            id,
            name
        FROM path_cte
        ORDER BY level DESC; -- Mengurutkan dari Root (level tertinggi) ke Target (level terendah)
    `;

	const path = await db.execute(pathQuery);

	function removeExt(filename: string) {
		const lastDotIndex = filename.lastIndexOf(".");
		if (lastDotIndex > 0 && lastDotIndex < filename.length - 1) {
			const lastSlashIndex = filename.lastIndexOf("/");
			return filename.slice(0, lastSlashIndex === -1 ? 0 : lastSlashIndex);
		}
		return filename;
	}

	const id = path.map((item: any) => item.id).join("/");
	const name = path.map((item: any) => item.name).join("/");
	return { id: removeExt(id), name: removeExt(name) };
}

const app = new Elysia()
	.use(cors())
	.decorate("db", db)

	.get("/folders", async ({ db }) => {
		const allNodes = await db.select().from(nodes);
		return buildTree(allNodes);
	})

	.get("/folder/:id", async ({ db, params: { id } }) => {
		const idNum = Number(id);
		let path;
		if (Number.isNaN(idNum)) {
			return { code: 400, msg: "Invalid folder id" };
		}

		const folder = await db.query.nodes.findFirst({
			where: eq(nodes.id, idNum),
		});

		if (folder?.parentId) path = await getPathToRoot(db, idNum);

		return { folder, path };
	})

	.get(
		"/folders/search",
		async ({ db, query: { name } }) => {
			if (!name) {
				return { code: 400, msg: "Query parameter 'name' is required" };
			}

			const data = await db.query.nodes.findMany({
				where: like(sql`lower(${nodes.name})`, `%${name.toLowerCase()}%`),
			});

			if (!data)
				return { code: 404, msg: `Node with name '${name}' not found` };

			return { data };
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
