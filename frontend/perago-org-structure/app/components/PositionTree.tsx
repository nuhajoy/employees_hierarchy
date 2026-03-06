'use client';

import { Tree } from '@mantine/core';
import { Position } from '../types/position';

interface PositionTreeProps {
  data: Position[];
  onSelect: (position: Position) => void;
}

function buildTreeNodes(nodes: Position[]): any[] {
  return nodes.map((node) => ({
    value: node.id,
    label: node.name,
    description: node.description || undefined,
    children: node.children && node.children.length > 0 ? buildTreeNodes(node.children) : undefined,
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
            // We need to find the full node data — here we just use value as id
            // In real app you can keep a map or pass full data
            const found = findPositionById(data, node.value);
            if (found) onSelect(found);
          }}
        >
          <span className="font-medium">{node.label}</span>
          {node.description && <span className="text-sm text-gray-500 ml-2">({node.description})</span>}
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