"use client";
import { useState, useEffect } from "react";
import { Stack, Title, Card, Text, Table, Group, ThemeIcon, RingProgress, Grid, Badge } from "@mantine/core";
import { IconChartDonut, IconStar, IconCalendar } from "@tabler/icons-react";
import { getStatistics } from "@/lib/database";
import { Statistics as StatisticsType } from "@/types/database";

interface Summary { total: number; correct: number; wrong: number; }

export default function Statistics() {
  const [stats, setStats] = useState<StatisticsType[]>([]);
  const [summary, setSummary] = useState<Summary>({ total: 0, correct: 0, wrong: 0 });

  useEffect(() => { loadStatistics(); }, []);

  async function loadStatistics() {
    const { data } = await getStatistics();
    if (data) {
      setStats(data);
      const totalCorrect = data.reduce((sum, s) => sum + s.correct_count, 0);
      const totalWrong = data.reduce((sum, s) => sum + s.wrong_count, 0);
      setSummary({ total: totalCorrect + totalWrong, correct: totalCorrect, wrong: totalWrong });
    }
  }

  const successRate = summary.total > 0 ? +((summary.correct / summary.total) * 100).toFixed(1) : 0;

  return (
    <Stack gap="lg" style={{ background: "linear-gradient(180deg,#fff0f6,#f3f0ff)", padding: 16, borderRadius: 24 }}>
      <Group>
        <ThemeIcon size={36} radius="xl" variant="gradient" gradient={{ from: "pink", to: "grape" }}>
          <IconChartDonut size={22} />
        </ThemeIcon>
        <Title order={2} style={{ background: "linear-gradient(90deg,#d6336c,#845ef7)", WebkitBackgroundClip: "text", color: "transparent" }}>Statistika</Title>
      </Group>

      <Grid>
        <Grid.Col span={{ base: 12, sm: 5 }}>
          <Card shadow="md" padding="lg" radius="xl" style={{ border: "1px solid #ffe3ec", background: "#ffffffcc" }}>
            <Group align="center" justify="space-between">
              <RingProgress size={140} thickness={14} sections={[{ value: successRate, color: "pink" }]} label={<Text ta="center" fz="lg" fw={700}>{successRate}%</Text>} />
              <Stack gap={4}>
                <Text size="xl" fw={700}>Üldine statistika</Text>
                <Text>Kokku katseid: {summary.total}</Text>
                <Text c="green">Õigeid vastuseid: {summary.correct}</Text>
                <Text c="red">Valesti vastuseid: {summary.wrong}</Text>
              </Stack>
            </Group>
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, sm: 7 }}>
          <Card shadow="md" padding="lg" radius="xl" style={{ border: "1px solid #ffe3ec", background: "#ffffffcc" }}>
            <Group mb="sm">
              <IconStar size={18} color="#d6336c" />
              <Title order={3} style={{ color: "#d6336c" }}>Kaartide statistika</Title>
            </Group>
            <Table highlightOnHover withTableBorder withColumnBorders stickyHeader>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Küsimus</Table.Th>
                  <Table.Th>Kategooria</Table.Th>
                  <Table.Th>Õiged</Table.Th>
                  <Table.Th>Valed</Table.Th>
                  <Table.Th>
                    <Group gap={6}>
                      <IconCalendar size={14} /> Viimane katse
                    </Group>
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {stats.map((stat) => (
                  <Table.Tr key={stat.id}>
                    <Table.Td>{stat.cards?.question}</Table.Td>
                    <Table.Td><Badge color="grape" variant="light">{stat.cards?.categories?.name}</Badge></Table.Td>
                    <Table.Td>{stat.correct_count}</Table.Td>
                    <Table.Td>{stat.wrong_count}</Table.Td>
                    <Table.Td>{stat.last_attempt ? new Date(stat.last_attempt).toLocaleDateString("et-EE") : "Pole veel"}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}