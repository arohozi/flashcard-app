// ========================= CardManager.tsx =========================
"use client";
import { useState, useEffect } from "react";
import { TextInput, Textarea, Button, Card, Group, Stack, Title, Modal, Badge, Divider, ThemeIcon, Tooltip } from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconHearts, IconEdit, IconTrash, IconPlus, IconSparkles } from "@tabler/icons-react";
import { createCard, getCardsByCategory, updateCard, deleteCard } from "@/lib/database";
import { Category, Card as CardType } from "@/types/database";

interface CardManagerProps { category: Category; }
interface FormValues { question: string; answer: string; }

export default function CardManager({ category }: CardManagerProps) {
  const [cards, setCards] = useState<CardType[]>([]);
  const [modalOpened, setModalOpened] = useState(false);
  const [editingCard, setEditingCard] = useState<CardType | null>(null);
  const form = useForm<FormValues>({ initialValues: { question: "", answer: "" }, validate: { question: (v) => (!v ? "Küsimus on kohustuslik" : null), answer: (v) => (!v ? "Vastus on kohustuslik" : null) } });

  useEffect(() => { if (category) loadCards(); }, [category]);

  async function loadCards() {
    const { data, error } = await getCardsByCategory(category.id);
    if (error) notifications.show({ title: "Viga", message: "Kaartide laadimine ebaõnnestus", color: "red" }); else setCards(data || []);
  }

  async function handleSubmit(values: FormValues) {
    if (editingCard) {
      const { error } = await updateCard(editingCard.id, values.question, values.answer);
      if (error) notifications.show({ title: "Viga", message: "Kaardi uuendamine ebaõnnestus", color: "red" }); else notifications.show({ title: "✨ Uuendatud!", message: "Kaart uuendatud!", color: "pink" });
    } else {
      const { error } = await createCard(category.id, values.question, values.answer);
      if (error) notifications.show({ title: "Viga", message: "Kaardi loomine ebaõnnestus", color: "red" }); else notifications.show({ title: "🎀 Valmis!", message: "Kaart loodud!", color: "pink" });
    }
    form.reset(); setModalOpened(false); setEditingCard(null); loadCards();
  }

  async function handleDelete(cardId: string) {
    const { error } = await deleteCard(cardId);
    if (error) notifications.show({ title: "Viga", message: "Kaardi kustutamine ebaõnnestus", color: "red" }); else { notifications.show({ title: "🗑️ Kustutatud", message: "Kaart kustutatud!", color: "pink" }); loadCards(); }
  }

  function openEditModal(card: CardType) {
    setEditingCard(card);
    form.setValues({ question: card.question, answer: card.answer });
    setModalOpened(true);
  }

  return (
    <Stack gap="lg" style={{ background: "linear-gradient(180deg, #fff5f7 0%, #f8f0ff 100%)", padding: 16, borderRadius: 24 }}>
      <Group justify="space-between" align="center">
        <Group>
          <ThemeIcon size={36} radius="xl" variant="gradient" gradient={{ from: "pink", to: "grape" }}><IconHearts size={22} /></ThemeIcon>
          <Title order={2} style={{ background: "linear-gradient(90deg, #d6336c, #845ef7)", WebkitBackgroundClip: "text", color: "transparent" }}>{category.name} · Kaardid</Title>
        </Group>
        <Button leftSection={<IconPlus size={18} />} variant="gradient" gradient={{ from: "pink", to: "grape" }} radius="xl" onClick={() => { setEditingCard(null); form.reset(); setModalOpened(true); }}>Lisa uus kaart</Button>
      </Group>
      <Divider style={{ borderTopColor: "#ffd6e7" }} />
      <Stack gap="md">
        {cards.map((card) => (
          <Card key={card.id} shadow="md" padding="lg" radius="xl" style={{ background: "#ffffffcc", border: "1px solid #ffe3ec", boxShadow: "0 6px 18px rgba(255, 105, 180, 0.15)" }}>
            <Stack gap="xs">
              <Group justify="space-between">
                <Title order={4} style={{ color: "#d6336c" }}>K: {card.question}</Title>
                <Badge variant="light" color="pink" radius="lg" leftSection={<IconSparkles size={14} />}>Õppimiseks</Badge>
              </Group>
              <p style={{ margin: 0, color: "#7048e8" }}>V: {card.answer}</p>
              <Group gap="sm">
                <Tooltip label="Muuda" withArrow><Button size="xs" variant="light" color="grape" radius="xl" leftSection={<IconEdit size={16} />} onClick={() => openEditModal(card)}>Muuda</Button></Tooltip>
                <Tooltip label="Kustuta" withArrow><Button size="xs" color="pink" variant="light" radius="xl" leftSection={<IconTrash size={16} />} onClick={() => handleDelete(card.id)}>Kustuta</Button></Tooltip>
              </Group>
            </Stack>
          </Card>
        ))}
      </Stack>
      <Modal opened={modalOpened} onClose={() => { setModalOpened(false); setEditingCard(null); form.reset(); }} title={editingCard ? "Muuda kaarti" : "Lisa uus kaart"} radius="lg" overlayProps={{ blur: 2 }}>
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <TextInput label="Küsimus" placeholder="Sisesta küsimus" radius="xl" {...form.getInputProps("question")} />
            <Textarea label="Vastus" placeholder="Sisesta vastus" radius="xl" minRows={3} {...form.getInputProps("answer")} />
            <Button type="submit" radius="xl" variant="gradient" gradient={{ from: "pink", to: "grape" }}>{editingCard ? "Uuenda" : "Loo"}</Button>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}