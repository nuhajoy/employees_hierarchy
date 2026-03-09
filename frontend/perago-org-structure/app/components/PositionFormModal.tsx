"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  Modal,
  TextInput,
  Textarea,
  Select,
  Button,
  Group,
  LoadingOverlay,
  Paper,
  Text,
  Stack,
  Divider,
  Badge,
  Box,
} from "@mantine/core";
import { IconChevronRight, IconUser } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import {
  createPosition,
  updatePosition,
  deletePosition,
  fetchTree,
} from "../store/positionSlice";
import { Position } from "../types/position";

const schema = yup.object().shape({
  name: yup.string().required("Position name is required").min(2),
  description: yup.string().nullable().default(""),
  // Hierarchy rule at form level:
  // - CEO can be created/updated without parent (root).
  // - All other positions must select a parent.
  parentId: yup
    .string()
    .nullable()
    .default(null)
    .when("name", (nameValue: unknown, schema) => {
      const value =
        typeof nameValue === "string"
          ? nameValue.trim().toLowerCase()
          : undefined;
      if (!value) {
        return schema;
      }
      if (value === "ceo") {
        // CEO must not have a parent
        return schema.test(
          "ceo-has-no-parent",
          "CEO cannot report to any other position",
          (curr) => curr == null,
        );
      }
      // Non-CEO must have a parent
      return schema.required("Non-root positions must report to a parent");
    }),
});

/** Form shape: name required, description and parentId optional/nullable */
interface PositionFormValues {
  name: string;
  description: string | null;
  parentId: string | null;
}

function getErrorMessage(error: unknown, fallback: string): string {
  // Try to read Axios-style error response first
  if (typeof error === "object" && error !== null && "response" in error) {
    const resp = (error as any).response;
    const msg = resp?.data?.message;
    if (Array.isArray(msg) && msg.length > 0) {
      return String(msg[0]);
    }
    if (typeof msg === "string") {
      return msg;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

/** Flatten tree to all positions recursively for Select options */
function flattenTree(positions: Position[]): Position[] {
  const result: Position[] = [];
  function walk(nodes: Position[]) {
    for (const node of nodes) {
      result.push(node);
      if (node.children?.length) walk(node.children);
    }
  }
  walk(positions);
  return result;
}

/** Get hierarchy path from root to target position (e.g. ["CEO", "CTO", "Project Manager"]) */
function getHierarchyPath(positions: Position[], targetId: string): string[] {
  function walk(nodes: Position[], path: string[]): string[] | null {
    for (const node of nodes) {
      const currentPath = [...path, node.name];
      if (node.id === targetId) return currentPath;
      if (node.children?.length) {
        const found = walk(node.children, currentPath);
        if (found) return found;
      }
    }
    return null;
  }
  return walk(positions, []) ?? [];
}

interface PositionFormModalProps {
  opened: boolean;
  onClose: () => void;
  position: Position | null;
}

export default function PositionFormModal({
  opened,
  onClose,
  position,
}: PositionFormModalProps) {
  const dispatch = useAppDispatch();
  const { tree, status } = useAppSelector((state) => state.positions);

  const flatPositions = flattenTree(tree);
  const hierarchyPath = useMemo(
    () => (position ? getHierarchyPath(tree, position.id) : []),
    [tree, position],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<PositionFormValues>({
    resolver: yupResolver(schema) as import("react-hook-form").Resolver<PositionFormValues>,
    defaultValues: {
      name: "",
      description: null,
      parentId: null,
    },
  });

  const parentId = watch("parentId");

  useEffect(() => {
    if (opened) {
      if (position) {
        reset({
          name: position.name,
          description: position.description || "",
          parentId: position.parent?.id ?? null,
        });
      } else {
        reset({
          name: "",
          description: "",
          parentId: null,
        });
      }
    }
  }, [opened, position, reset]);

  const parentOptions = flatPositions
    .filter((p) => p.id !== position?.id)
    .map((p) => ({
      value: p.id,
      label: p.parent ? `${p.name} (${p.parent.name})` : `${p.name} (Root)`,
    }));

  const onSubmit = async (values: PositionFormValues) => {
    try {
      if (position) {
        const payload = {
          id: position.id,
          name: values.name,
          description: values.description ?? undefined,
          parentId: values.parentId ?? undefined,
        };
        await dispatch(updatePosition(payload)).unwrap();
        notifications.show({
          title: "Success",
          message: "Position updated",
          color: "green",
        });
      } else {
        await dispatch(
          createPosition({
            name: values.name,
            description: values.description ?? undefined,
            parentId: values.parentId ?? undefined,
          })
        ).unwrap();
        notifications.show({
          title: "Success",
          message: "Position created",
          color: "green",
        });
      }
      dispatch(fetchTree());
      onClose();
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        "Hierarchy rule violated or server error while saving position.",
      );
      notifications.show({
        title: "Hierarchy error",
        message,
        color: "red",
      });
    }
  };

  const handleDelete = async () => {
    if (!position) return;
    if (!confirm("Are you sure you want to delete this position?")) return;

    try {
      await dispatch(deletePosition(position.id)).unwrap();
      notifications.show({
        title: "Success",
        message: "Position deleted",
        color: "green",
      });
      dispatch(fetchTree());
      onClose();
    } catch (err: unknown) {
      const message = getErrorMessage(
        err,
        "Cannot delete position (maybe has children?)",
      );
      notifications.show({
        title: "Error",
        message,
        color: "red",
      });
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Box className="flex items-center gap-2">
          <IconUser size={20} className="text-[#3b82f6]" />
          <Text fw={600} size="lg">
            {position ? "Edit Position" : "Create New Position"}
          </Text>
        </Box>
      }
      size="md"
      radius="lg"
      styles={{
        header: { borderBottom: "1px solid #e5e7eb", padding: "16px 24px" },
        body: { padding: 24 },
      }}
    >
      <LoadingOverlay visible={status === "loading"} zIndex={1000} />

      {position && hierarchyPath.length > 0 && (
        <Paper
          withBorder
          p="md"
          radius="md"
          mb="lg"
          style={{ background: "#f9fafb", borderColor: "#e5e7eb" }}
        >
          <Text size="xs" fw={600} c="dimmed" tt="uppercase" mb={6}>
            Position in Hierarchy
          </Text>
          <Group gap={4} wrap="wrap">
            {hierarchyPath.map((name, i) => (
              <Group key={i} gap={4}>
                {i > 0 && (
                  <IconChevronRight size={14} className="text-[#9ca3af]" />
                )}
                <Badge
                  variant="light"
                  color={i === hierarchyPath.length - 1 ? "blue" : "gray"}
                  size="sm"
                >
                  {name}
                </Badge>
              </Group>
            ))}
          </Group>
        </Paper>
      )}

      <form onSubmit={handleSubmit(onSubmit)}>
        <Stack gap="md">
          <TextInput
            label="Position Name"
            placeholder="e.g. Chief Technology Officer"
            error={errors.name?.message}
            {...register("name")}
            required
            styles={{ input: { borderRadius: 8 } }}
          />

          <Textarea
            label="Description"
            placeholder="Brief description of the role (e.g. CTO, Project Manager)"
            {...register("description")}
            minRows={2}
            styles={{ input: { borderRadius: 8 } }}
          />

          <Select
            label="Reports To (Managing Position)"
            placeholder="Select parent (leave empty for Root / CEO)"
            data={parentOptions}
            value={parentId ?? null}
            searchable
            clearable
            onChange={(val) => setValue("parentId", val ?? null)}
            styles={{ input: { borderRadius: 8 } }}
          />
        </Stack>

        <Divider my="xl" />

        <Group justify="space-between" wrap="wrap" gap="sm">
          <Button type="submit" style={{ backgroundColor: "#3b82f6" }}>
            {position ? "Update Position" : "Create Position"}
          </Button>
          {position && (
            <Button color="red" variant="light" onClick={handleDelete}>
              Delete Position
            </Button>
          )}
        </Group>
      </form>
    </Modal>
  );
}
