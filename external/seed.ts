import { db } from "../src/db";
import { nodes } from "../src/db/schema";

async function seed() {
	console.log("🌱 Seeding database...");
	await db.delete(nodes);
	const randomDate = () =>
		new Date(Date.now() - Math.floor(Math.random() * 1000000000));

	const roots = await db
		.insert(nodes)
		.values([
			{
				name: "Documents",
				type: "folder",
				size: null,
				lastUpdate: randomDate(),
			},
			{
				name: "Pictures",
				type: "folder",
				size: null,
				lastUpdate: randomDate(),
			},
			{ name: "Work", type: "folder", size: null, lastUpdate: randomDate() },
		])
		.returning();

	const docsId = roots[0].id;
	const picsId = roots[1].id;
	const workId = roots[2].id;

	const docSubs = await db
		.insert(nodes)
		.values([
			{
				name: "Invoices",
				parentId: docsId,
				type: "folder",
				size: null,
				lastUpdate: randomDate(),
			},
			{
				name: "Personal",
				parentId: docsId,
				type: "folder",
				size: null,
				lastUpdate: randomDate(),
			},
			{
				name: "Vacation 2023",
				parentId: picsId,
				type: "folder",
				size: null,
				lastUpdate: randomDate(),
			},
			{
				name: "Website Redesign",
				parentId: workId,
				type: "folder",
				size: null,
				lastUpdate: randomDate(),
			},
		])
		.returning();

	const projectsId = docSubs[3].id;
	await db.insert(nodes).values([
		{
			name: "resume.pdf",
			parentId: docsId,
			type: "doc",
			size: 1024,
			lastUpdate: randomDate(),
		},
		{
			name: "budget.xlsx",
			parentId: projectsId,
			type: "doc",
			size: 2048,
			lastUpdate: randomDate(),
		},
		{
			name: "notes.txt",
			parentId: docSubs[1].id,
			type: "doc",
			size: 128,
			lastUpdate: randomDate(),
		},
		{
			name: "logo.png",
			parentId: picsId,
			type: "img",
			size: 5000,
			lastUpdate: randomDate(),
		},
		{
			name: "banner_v1.jpg",
			parentId: projectsId,
			type: "img",
			size: 15000,
			lastUpdate: randomDate(),
		},
		{
			name: "beach.jpg",
			parentId: docSubs[2].id,
			type: "img",
			size: 8500,
			lastUpdate: randomDate(),
		},
	]);

	console.log("✅ Seeding complete!");
	process.exit(0);
}

seed();
