"use client";

import { Card, Text, Avatar, Group, rem } from "@mantine/core";
import { IconUser } from "@tabler/icons-react";
import { Position } from "../types/position";

interface PositionCardListProps {
  data: Position[];
  onSelect: (position: Position) => void;
  /** When true, renders as a simple flat grid of cards. When false, can show nested. */
  flat?: boolean;
}

function PositionCard({
  position,
  onSelect,
}: {
  position: Position;
  onSelect: (position: Position) => void;
}) {
  const title = position.description || "Position";
  return (
    <Card
      shadow="sm"
      padding="md"
      radius="md"
      withBorder
      className="cursor-pointer hover:border-[#3b82f6] hover:shadow-md transition-all bg-white"
      onClick={() => onSelect(position)}
    >
      <Group gap="md">
        <Avatar radius="xl" color="blue" size={48}>
          <IconUser size={24} />
        </Avatar>
        <div>
          <Text fw={600} size="md" c="dark">
            {position.name}
          </Text>
          <Text size="sm" c="dimmed" tt="uppercase">
            {title}
          </Text>
          {position.parent && (
            <Text size="xs" c="dimmed" mt={4}>
              Reports to: {position.parent.name}
            </Text>
          )}
        </div>
      </Group>
    </Card>
  );
}

/** Flatten tree to list for simple display */
function flattenPositions(positions: Position[]): Position[] {
  const result: Position[] = [];
  function walk(nodes: Position[]) {
    for (const node of nodes) {
      result.push(node);
      if (node.children && node.children.length > 0) {
        walk(node.children);
      }
    }
  }
  walk(positions);
  return result;
}

export default function PositionCardList({
  data,
  onSelect,
  flat = true,
}: PositionCardListProps) {
  const positions = flat ? flattenPositions(data) : data;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {positions.map((position) => (
        <PositionCard
          key={position.id}
          position={position}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
