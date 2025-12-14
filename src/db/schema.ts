import {
	pgTable,
	serial,
	text,
	timestamp,
	integer,
	pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const nodeTypeEnum = pgEnum("node_type", ["folder", "doc", "img"]);

export const nodes = pgTable("nodes", {
	id: serial("id").primaryKey(),
	name: text("name").notNull(),
	parentId: integer("parent_id"),
	type: nodeTypeEnum("type").notNull().default("folder"),
	lastUpdate: timestamp("last_update").defaultNow().notNull(),
	size: integer("size"),
});

export const nodesRelations = relations(nodes, ({ one, many }) => ({
	parent: one(nodes, {
		fields: [nodes.parentId],
		references: [nodes.id],
		relationName: "parent_child",
	}),
	children: many(nodes, { relationName: "parent_child" }),
}));

export type Node = typeof nodes.$inferSelect;
export type NewNode = typeof nodes.$inferInsert;
