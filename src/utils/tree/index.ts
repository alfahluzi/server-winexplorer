import type { Node } from "../../db/schema";

export interface TreeNode extends Node {
	children: TreeNode[];
}

export function buildTree(nodes: Node[]): TreeNode[] {
	const nodeMap = new Map<number, TreeNode>();
	const tree: TreeNode[] = [];

	nodes.forEach((node) => {
		nodeMap.set(node.id, { ...node, children: [] });
	});
	nodes.forEach((node) => {
		const treeNode = nodeMap.get(node.id)!;

		if (node.parentId === null) tree.push(treeNode);
		else {
			const parent = nodeMap.get(node.parentId);
			if (parent) parent.children.push(treeNode);
		}
	});

	return tree;
}
