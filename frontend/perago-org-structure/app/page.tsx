"use client";

import { useEffect, useState } from "react";
import { Title, Button, Container, Paper } from "@mantine/core";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { fetchTree } from "./store/positionSlice";
import PositionTree from "./components/PositionTree";
import PositionFormModal from "./components/PositionFormModal";
import { Position } from "./types/position";

export default function Home() {
  const dispatch = useAppDispatch();
  const { tree, status } = useAppSelector((state) => state.positions);

  const [modalOpened, setModalOpened] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(
    null,
  );

  useEffect(() => {
    dispatch(fetchTree());
  }, [dispatch]);

  const handleCreateNew = () => {
    setSelectedPosition(null);
    setModalOpened(true);
  };

  const handleSelect = (position: Position) => {
    setSelectedPosition(position);
    setModalOpened(true);
  };

  return (
    <main className="min-h-screen bg-gray-50 py-10">
      <Container size="lg">
        <div className="flex justify-between items-center mb-8">
          <Title order={1} className="text-3xl">
            Organization Hierarchy
          </Title>
          <Button onClick={handleCreateNew} size="md">
            + New Position
          </Button>
        </div>

        <Paper withBorder p="xl" radius="md" shadow="sm">
          {status === "loading" ? (
            <div className="text-center py-10">Loading hierarchy...</div>
          ) : tree.length === 0 ? (
            <div className="text-center py-10 text-gray-500">
              No positions yet. Create your first one!
            </div>
          ) : (
            <PositionTree data={tree} onSelect={handleSelect} />
          )}
        </Paper>
      </Container>

      <PositionFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        position={selectedPosition}
      />
    </main>
  );
}
