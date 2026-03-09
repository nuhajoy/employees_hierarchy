"use client";

import { Tree, type TreeNodeData } from "@mantine/core";
import { Position } from "../types/position";

interface PositionTreeProps {
  data: Position[];
  onSelect: (position: Position) => void;
}

function buildTreeNodes(nodes: Position[]): TreeNodeData[] {
  return nodes.map((node) => ({
    value: node.id,
    label: node.description ? `${node.name} (${node.description})` : node.name,
    children:
      node.children && node.children.length > 0
        ? buildTreeNodes(node.children)
        : undefined,
  }));
}

export default function PositionTree({ data, onSelect }: PositionTreeProps) {
  const treeData = buildTreeNodes(data);

  return (
    <Tree
      data={treeData}
      renderNode={({ node }) => (
        <div
          className="cursor-pointer py-1 px-2 hover:bg-blue-50 rounded transition-colors"
          onClick={() => {
            const found = findPositionById(data, node.value);
            if (found) onSelect(found);
          }}
        >
          <span className="font-medium">{node.label}</span>
        </div>
      )}
    />
  );
}

// Helper to find full position by id in the tree
function findPositionById(nodes: Position[], id: string): Position | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findPositionById(node.children, id);
      if (found) return found;
    }
  }
  return undefined;
}
