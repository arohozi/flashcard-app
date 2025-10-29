"use client";
import { useState, useEffect } from "react";
import { Button, Card, Stack, Title, Group, TextInput, Text, Progress, ThemeIcon, Badge } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconPlayerPlay, IconHeart, IconRefresh, IconDice3 } from "@tabler/icons-react";
import { getCardsByCategory, updateStatistics } from "@/lib/database";
import { Category, Card as CardType } from "@/types/database";

interface PlayModeProps { category: Category; onBack: () => void; }
interface Score { correct: number; wrong: number; }

export default function PlayMode({ category, onBack }: PlayModeProps) {
  const [cards, setCards] = useState<CardType[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [userAnswer, setUserAnswer] = useState("");
  const [isRandom, setIsRandom] = useState(false);
  const [score, setScore] = useState<Score>({ correct: 0, wrong: 0 });

  useEffect(() => { loadCards(); }, [category, isRandom]);

  async function loadCards() {
    const { data, error } = await getCardsByCategory(category.id);
    if (error) {
      notifications.show({ title: "Viga", message: "Kaartide laadimine ebaõnnestus", color: "red" });
    } else {
      const loaded = data || [];
      setCards(isRandom ? [...loaded].sort(() => Math.random() - 0.5) : loaded);
    }
  }

  function handleCheckAnswer() {
    const currentCard = cards[currentIndex];
    const isCorrect = userAnswer.trim().toLowerCase() === currentCard.answer.trim().toLowerCase();
    updateStatistics(currentCard.id, isCorrect);
    setScore((s) => ({ correct: s.correct + (isCorrect ? 1 : 0), wrong: s.wrong + (!isCorrect ? 1 : 0) }));

    notifications.show({
      title: isCorrect ? "💖 Õige!" : "Ooops…",
      message: isCorrect ? "Suurepärane vastus!" : `Õige vastus: ${currentCard.answer}`,
      color: isCorrect ? "pink" : "red",
    });

    setShowAnswer(true);
  }

  function handleNext() {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((i) => i + 1);
      setShowAnswer(false);
      setUserAnswer("");
    } else {
      notifications.show({ title: "🎉 Lõpp!", message: `Õiged: ${score.correct}, Valed: ${score.wrong}` , color: "grape" });
      onBack();
    }
  }

  if (cards.length === 0) {
    return (
      <Stack gap="md" style={{ background: "linear-gradient(180deg,#fff0f6,#f3f0ff)", padding: 16, borderRadius: 24 }}>
        <Title order={2}>Kaarte pole saadaval</Title>
        <Button radius="xl" variant="gradient" gradient={{ from: "pink", to: "grape" }} onClick={onBack}>Tagasi</Button>
      </Stack>
    );
  }

  const current = cards[currentIndex];
  const total = score.correct + score.wrong;
  const success = total > 0 ? (score.correct / total) * 100 : 0;

  return (
    <Stack gap="md" style={{ background: "linear-gradient(180deg,#fff5f7,#f8f0ff)", padding: 16, borderRadius: 24 }}>
      <Group justify="space-between" align="center">
        <Group>
          <ThemeIcon variant="gradient" gradient={{ from: "pink", to: "grape" }} radius="xl" size={36}>
            <IconPlayerPlay size={20} />
          </ThemeIcon>
          <Title order={2} style={{ background: "linear-gradient(90deg,#d6336c,#845ef7)", WebkitBackgroundClip: "text", color: "transparent" }}>
            Mängurežiim · {category.name}
          </Title>
        </Group>
        <Group>
          <Button radius="xl" variant={isRandom ? "filled" : "outline"} color="grape" leftSection={<IconDice3 size={16} />} onClick={() => { setIsRandom(!isRandom); setCurrentIndex(0); setShowAnswer(false); setUserAnswer(""); }}>
            {isRandom ? "Juhuslik" : "Järjestatud"}
          </Button>
          <Button radius="xl" variant="light" color="pink" leftSection={<IconRefresh size={16} />} onClick={onBack}>Tagasi</Button>
        </Group>
      </Group>

      <Progress value={((currentIndex + (showAnswer ? 1 : 0)) / cards.length) * 100} radius="xl" size="lg" color="pink" />
      <Text size="sm">Kaart {currentIndex + 1} / {cards.length} · Õiged: {score.correct} · Valed: {score.wrong}</Text>

      <Card shadow="md" padding="xl" radius="xl" style={{ border: "1px solid #ffe3ec", background: "#ffffffcc" }}>
        <Stack gap="lg">
          <Title order={3} style={{ color: "#d6336c" }}>{current.question}</Title>

          {!showAnswer ? (
            <>
              <TextInput placeholder="Sisesta vastus" value={userAnswer} onChange={(e) => setUserAnswer(e.currentTarget.value)} radius="xl" onKeyDown={(e) => { if (e.key === "Enter") handleCheckAnswer(); }} />
              <Button radius="xl" variant="gradient" gradient={{ from: "pink", to: "grape" }} onClick={handleCheckAnswer} disabled={!userAnswer.trim()} leftSection={<IconHeart size={16} />}>
                Kontrolli
              </Button>
            </>
          ) : (
            <>
              <Badge color="pink" radius="lg" variant="light" size="lg">Õige vastus: {current.answer}</Badge>
              <Text size="md">Sinu vastus: {userAnswer}</Text>
              <Button radius="xl" variant="gradient" gradient={{ from: "grape", to: "pink" }} onClick={handleNext}>
                {currentIndex < cards.length - 1 ? "Järgmine" : "Lõpeta"}
              </Button>
            </>
          )}
        </Stack>
      </Card>
    </Stack>
  );
}
