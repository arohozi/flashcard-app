"use client";
import { useState, useEffect } from "react";
import { TextInput, Button, Card, Group, Stack, Title, SimpleGrid, ThemeIcon } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconFolderHeart, IconPlus } from "@tabler/icons-react";
import { createCategory, getCategories } from "../lib/database";
import { Category } from "../types/database";

interface CategoryManagerProps { onSelectCategory: (category: Category) => void; }

export default function CategoryManager({ onSelectCategory }: CategoryManagerProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState("");

  useEffect(() => { loadCategories(); }, []);

  async function loadCategories() {
    const { data, error } = await getCategories();
    if (error) {
      notifications.show({ title: "Viga", message: "Kategooriate laadimine ebaõnnestus", color: "red" });
    } else {
      setCategories(data || []);
    }
  }

  async function handleCreateCategory() {
    if (!newCategory.trim()) return;
    const { error } = await createCategory(newCategory);
    if (error) {
      notifications.show({ title: "Viga", message: "Kategooria loomine ebaõnnestus", color: "red" });
    } else {
      notifications.show({ title: "💗 Loodud!", message: "Kategooria loodud!", color: "pink" });
      setNewCategory("");
      loadCategories();
    }
  }

  return (
    <Stack gap="lg" style={{ background: "linear-gradient(180deg, #fff0f6, #f3f0ff)", padding: 16, borderRadius: 24 }}>
      <Group justify="space-between">
        <Group>
          <ThemeIcon size={36} radius="xl" variant="gradient" gradient={{ from: "pink", to: "grape" }}>
            <IconFolderHeart size={22} />
          </ThemeIcon>
          <Title order={2} style={{ background: "linear-gradient(90deg,#d6336c,#845ef7)", WebkitBackgroundClip: "text", color: "transparent" }}>Kategooriad</Title>
        </Group>
        <Group>
          <TextInput placeholder="Uus kategooria nimi" value={newCategory} onChange={(e) => setNewCategory(e.currentTarget.value)} radius="xl" />
          <Button onClick={handleCreateCategory} leftSection={<IconPlus size={16} />} radius="xl" variant="gradient" gradient={{ from: "pink", to: "grape" }}>
            Lisa kategooria
          </Button>
        </Group>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
        {categories.map((cat) => (
          <Card key={cat.id} shadow="md" padding="lg" radius="xl" style={{ cursor: "pointer", border: "1px solid #ffe3ec", background: "#ffffffcc" }} onClick={() => onSelectCategory(cat)}>
            <Group>
              <ThemeIcon variant="light" color="pink" radius="xl"><IconFolderHeart size={18} /></ThemeIcon>
              <Title order={4} style={{ color: "#d6336c" }}>{cat.name}</Title>
            </Group>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );
}