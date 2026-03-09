"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Title,
  Text,
  Button,
  Container,
  Paper,
  Group,
  Card,
  SimpleGrid,
  rem,
  Box,
  Center,
  Loader,
} from "@mantine/core";
import {
  IconPlus,
  IconRefresh,
  IconChartBar,
  IconArrowRight,
  IconArrowLeft,
  IconArrowsExchange,
  IconFileAnalytics,
} from "@tabler/icons-react";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { fetchTree } from "./store/positionSlice";
import PositionCardList from "./components/PositionCardList";
import PositionFormModal from "./components/PositionFormModal";
import { Position } from "./types/position";

const navLinks = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Solutions", href: "#solutions" },
  { label: "Enterprise", href: "#enterprise" },
];

const footerLinks = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
  { label: "Status", href: "#" },
  { label: "Contact", href: "#" },
];

function OrgTreeLogo({ className = "" }: { className?: string }) {
  return (
    <Group gap={8} className={className}>
      <div
        className="rounded-md flex items-center justify-center shrink-0"
        style={{
          width: 28,
          height: 28,
          background: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
        }}
      >
       
      </div>
      <span className="font-semibold text-[#1f2937] text-lg">OrgTree</span>
    </Group>
  );
}

export default function Home() {
  const dispatch = useAppDispatch();
  const { tree, status } = useAppSelector((state) => state.positions);

  const [modalOpened, setModalOpened] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);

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
    <>
      {/* Header */}
      <header className="border-b border-[#e5e7eb] bg-white/95 backdrop-blur sticky top-0 z-50">
        <Container size="lg" className="flex items-center justify-between h-16">
          <OrgTreeLogo />
          <nav className="flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[#374151] text-[15px] font-medium hover:text-[#1f2937] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </Container>
      </header>

      {/* Hero Section */}
      <Box
        component="section"
        className="relative overflow-hidden"
        style={{
          background: "#fafafa",
          padding: `${rem(80)} 0 ${rem(100)}`,
        }}
      >
        <Container size="lg" className="relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 mb-6 text-xs font-medium text-[#6b7280] bg-[#f3f4f6] border border-[#e5e7eb]"
              >
               
              </div>
              <Title
                order={1}
                className="text-[#1f2937] font-bold leading-tight mb-4"
                style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}
              >
                Effortless{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage: "linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)",
                  }}
                >
                  Organization
                </span>{" "}
                Management
              </Title>
              <Text
                className="text-[#4b5563] text-base leading-relaxed max-w-[540px] mb-8"
                size="md"
              >
                A streamlined tool for visualizing and managing your team&apos;s
                structure. Gain clarity on reporting lines and department
                hierarchies in seconds.
              </Text>
              <Button
                component={Link}
                href="/structure"
                size="lg"
                radius="md"
                rightSection={<IconArrowRight size={20} />}
                className="font-semibold"
                style={{
                  backgroundColor: "#3b82f6",
                  color: "white",
                }}
              >
                Get Started
              </Button>
            </div>

            {/* Hero image */}
            <div className="relative flex justify-center items-center min-h-[280px] lg:min-h-[320px]">
              <Image
                src="/hero.png"
                alt="Organization management"
                width={400}
                height={320}
                className="object-contain w-full max-w-[400px] h-auto"
              />
            </div>
          </div>
        </Container>
      </Box>

      {/* Interactive Structure Preview */}
      <Box component="section" py={rem(64)} id="tree-preview">
        <Container size="xl">
          <div className="text-center mb-10">
            <Title order={2} className="text-[#1f2937] font-bold mb-2">
              Your Organization Hierarchy
            </Title>
            <Text className="text-[#6b7280] text-base">
              Real reporting structure at a glance. Click any role to edit or open the full view.
            </Text>
          </div>

          <Paper
            shadow="sm"
            radius="lg"
            p="xl"
            className="min-h-[200px]"
            style={{
              background: "#f9fafb",
              border: "1px solid #e5e7eb",
            }}
          >
            <Group justify="space-between" mb="md">
              <Button
                variant="subtle"
                size="sm"
                leftSection={<IconRefresh size={16} />}
                onClick={() => dispatch(fetchTree())}
                className="text-[#6b7280]"
              >
                Refresh
              </Button>
              <Button
                component={Link}
                href="/structure"
                size="sm"
                style={{ backgroundColor: "#3b82f6" }}
              >
                View Full Structure
              </Button>
            </Group>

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
                  component={Link}
                  href="/structure"
                  leftSection={<IconPlus size={18} />}
                  style={{ backgroundColor: "#3b82f6" }}
                >
                  Add your first position
                </Button>
              </Center>
            ) : (
              <Box>
                <PositionCardList data={tree} onSelect={handleSelect} />
              </Box>
            )}
          </Paper>
        </Container>
      </Box>

      {/* Features Section */}
      <Box
        component="section"
        id="features"
        py={rem(64)}
        style={{ background: "#ffffff" }}
      >
        <Container size="lg">
          <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="xl">
            <Card
              shadow="sm"
              padding="lg"
              radius="lg"
              className="border border-[#e5e7eb] bg-[#f9fafb]"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 border border-[#e5e7eb] bg-white"
              >
                <IconRefresh size={22} className="text-[#3b82f6]" />
              </div>
              <Text fw={700} size="lg" className="text-[#1f2937] mb-2">
                Real-time Updates
              </Text>
              <Text size="sm" className="text-[#6b7280] leading-relaxed">
                Changes reflect instantly across your entire network. No more
                outdated static PDFs or spreadsheets.
              </Text>
            </Card>

            <Card
              shadow="sm"
              padding="lg"
              radius="lg"
              className="border border-[#e5e7eb] bg-[#f9fafb]"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 border border-[#e5e7eb] bg-white"
              >
                <IconArrowsExchange size={22} className="text-[#3b82f6]" />
              </div>
              <Text fw={700} size="lg" className="text-[#1f2937] mb-2">
                Seamless Integration
              </Text>
              <Text size="sm" className="text-[#6b7280] leading-relaxed">
                Connect with your existing HRIS, Slack, and SSO providers.
                Automatic sync keeps everything accurate.
              </Text>
            </Card>

            <Card
              shadow="sm"
              padding="lg"
              radius="lg"
              className="border border-[#e5e7eb] bg-[#f9fafb]"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 border border-[#e5e7eb] bg-white"
              >
                <IconFileAnalytics size={22} className="text-[#3b82f6]" />
              </div>
              <Text fw={700} size="lg" className="text-[#1f2937] mb-2">
                Advanced Analytics
              </Text>
              <Text size="sm" className="text-[#6b7280] leading-relaxed">
                Gain insights into team density, reporting lines, and span of
                control with built-in visualization tools.
              </Text>
            </Card>
          </SimpleGrid>
        </Container>
      </Box>

      {/* Footer */}
      <footer
        className="border-t border-[#e5e7eb] py-8"
        style={{ background: "#fafafa" }}
      >
        <Container size="lg" className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <OrgTreeLogo />
            <Text size="sm" className="text-[#9ca3af]">
              © 2004 OrgTree Systems Inc. All rights reserved.
            </Text>
          </div>
          <nav className="flex items-center gap-6">
            {footerLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[#9ca3af] text-sm hover:text-[#6b7280] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </Container>
      </footer>

      <PositionFormModal
        opened={modalOpened}
        onClose={() => setModalOpened(false)}
        position={selectedPosition}
      />
    </>
  );
}
