"use client";

import { useEffect } from "react";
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
} from "@mantine/core";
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
  description: yup.string().nullable(),
  parentId: yup.string().nullable(),
});

type PositionFormValues = yup.InferType<typeof schema>;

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

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<PositionFormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      description: "",
      parentId: null,
    },
  });

  useEffect(() => {
    if (opened) {
      if (position) {
        reset({
          name: position.name,
          description: position.description || "",
          parentId: position.parent?.id || null,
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

  const onSubmit = async (values: PositionFormValues) => {
    try {
      if (position) {
        await dispatch(updatePosition({ id: position.id, ...values })).unwrap();
        notifications.show({
          title: "Success",
          message: "Position updated",
          color: "green",
        });
      } else {
        await dispatch(createPosition(values)).unwrap();
        notifications.show({
          title: "Success",
          message: "Position created",
          color: "green",
        });
      }
      dispatch(fetchTree());
      onClose();
    } catch (err: any) {
      notifications.show({
        title: "Error",
        message: err.message || "Operation failed",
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
    } catch (err: any) {
      notifications.show({
        title: "Error",
        message: err.message || "Cannot delete position (maybe has children?)",
        color: "red",
      });
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={position ? `Edit ${position.name}` : "Create New Position"}
      size="md"
    >
      <LoadingOverlay visible={status === "loading"} />

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <TextInput
          label="Position Name"
          placeholder="e.g. Chief Technology Officer"
          error={errors.name?.message}
          {...register("name")}
          required
        />

        <Textarea
          label="Description"
          placeholder="Brief description of the role"
          {...register("description")}
        />

        <Select
          label="Reports to (Parent Position)"
          placeholder="Select parent (leave empty for root)"
          data={tree
            .flatMap((root) => [root, ...(root.children || [])])
            .filter((p) => p.id !== position?.id) // prevent self-reference
            .map((p) => ({
              value: p.id,
              label: `${p.name}${p.parent ? ` (${p.parent.name})` : " (Root)"}`,
            }))}
          searchable
          clearable
          defaultValue={position?.parent?.id || null}
          onChange={(val) => setValue("parentId", val || null)}
        />

        <Group justify="space-between" mt="xl">
          <Button type="submit" color="blue">
            {position ? "Update" : "Create"}
          </Button>

          {position && (
            <Button color="red" variant="outline" onClick={handleDelete}>
              Delete Position
            </Button>
          )}
        </Group>
      </form>
    </Modal>
  );
}
