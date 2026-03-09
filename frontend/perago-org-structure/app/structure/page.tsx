"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Title,
  Text,
  Button,
  Container,
  Group,
  TextInput,
  Center,
  Loader,
  rem,
  Box,
  Avatar,
} from "@mantine/core";
import { IconPlus, IconSearch, IconLayoutGrid } from "@tabler/icons-react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { fetchTree } from "../store/positionSlice";
import PositionCardList from "../components/PositionCardList";
import PositionFormModal from "../components/PositionFormModal";
import { Position } from "../types/position";

const tabs = [
  { id: "hierarchy", label: "Hierarchy" },
  { id: "directory", label: "Directory" },
  { id: "analytics", label: "Analytics" },
];

export default function StructurePage() {
  const dispatch = useAppDispatch();
  const { tree, status } = useAppSelector((state) => state.positions);

  const [activeTab, setActiveTab] = useState("hierarchy");
  const [search, setSearch] = useState("");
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

  const filteredTree = search.trim()
    ? filterPositions(tree, search.toLowerCase())
    : tree;

  return (
    <>
      {/* Nav Bar */}
      <header className="border-b border-[#e5e7eb] bg-white sticky top-0 z-50">
        <Container size="xl" className="py-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-6">
              <Link href="/" className="flex items-center gap-2 no-underline">
                <div
                  className="rounded-md flex items-center justify-center shrink-0"
                  style={{
                    width: 32,
                    height: 32,
                    background:
                      "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                  }}
                >
                  <IconLayoutGrid size={18} color="white" />
                </div>
                <span className="font-semibold text-[#1f2937] text-lg">
                  OrgChart Pro
                </span>
              </Link>

              <TextInput
                placeholder="Search employees, roles..."
                leftSection={<IconSearch size={16} />}
                value={search}
                onChange={(e) => setSearch(e.currentTarget.value)}
                size="sm"
                className="w-full max-w-xs hidden sm:block"
                styles={{
                  input: { borderRadius: 8, borderColor: "#e5e7eb" },
                }}
              />
            </div>

            <div className="flex items-center gap-6">
              <nav className="flex items-center gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                      activeTab === tab.id
                        ? "text-[#3b82f6] border-b-2 border-[#3b82f6]"
                        : "text-[#6b7280] hover:text-[#1f2937] hover:bg-[#f3f4f6]"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>

              <Button
                size="sm"
                leftSection={<IconPlus size={16} />}
                onClick={handleCreateNew}
                style={{ backgroundColor: "#3b82f6" }}
              >
                Add Position
              </Button>

              <Avatar radius="xl" color="pink" size={36} />
            </div>
          </div>
        </Container>
      </header>

      {/* Main Content */}
      <main className="bg-[#f9fafb] min-h-[calc(100vh-65px)] py-8">
        <Container size="xl">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <Title
                order={1}
                className="text-[#1f2937] font-bold text-2xl sm:text-3xl"
              >
                Organizational Structure
              </Title>
              <Text c="dimmed" size="sm" mt={4}>
                Visualizing reporting lines for your organization.
              </Text>
            </div>
          </div>

          {status === "loading" ? (
            <Center py="xl">
              <Loader size="lg" color="blue" />
            </Center>
          ) : tree.length === 0 ? (
            <Center py="xl" style={{ flexDirection: "column", gap: rem(16) }}>
              <Text c="dimmed" size="lg">
                No positions created yet
              </Text>
              <Button
                onClick={handleCreateNew}
                leftSection={<IconPlus size={18} />}
                style={{ backgroundColor: "#3b82f6" }}
              >
                Add your first position
              </Button>
            </Center>
          ) : activeTab === "hierarchy" || activeTab === "directory" ? (
            <Box>
              <PositionCardList data={filteredTree} onSelect={handleSelect} />
              {filteredTree.length === 0 && search.trim() && (
                <Center py="xl">
                  <Text c="dimmed">
                    No positions match &quot;{search}&quot;
                  </Text>
                </Center>
              )}
            </Box>
          ) : (
            <Box className="rounded-lg border border-[#e5e7eb] bg-white p-8 text-center">
              <Text c="dimmed">Analytics view coming soon.</Text>
            </Box>
          )}
        </Container>
      </main>

      <PositionFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        position={selectedPosition}
      />
    </>
  );
}

function filterPositions(positions: Position[], query: string): Position[] {
  const result: Position[] = [];
  function walk(nodes: Position[]) {
    for (const node of nodes) {
      const match =
        node.name.toLowerCase().includes(query) ||
        (node.description?.toLowerCase().includes(query) ?? false);
      if (match) result.push(node);
      if (node.children?.length) {
        walk(node.children);
      }
    }
  }
  walk(positions);
  return result;
}
