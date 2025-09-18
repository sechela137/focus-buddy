import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Text, TextInput, IconButton, ProgressBar } from 'react-native-paper';
import Screen from '@/src/components/Screen';
import { useRouter } from 'expo-router';

type Props = {
  initialMinutes?: number;
  type?: 'focus' | 'break';
};

export default function SessionScreen({ initialMinutes, type = 'focus' }: Props) {
  const router = useRouter();
  const [minutes, setMinutes] = useState<number>(initialMinutes ?? (type === 'break' ? 5 : 25));
  const [secondsLeft, setSecondsLeft] = useState<number>(minutes * 60);
  const [running, setRunning] = useState<boolean>(false);

  const totalSeconds = useMemo(() => Math.max(1, minutes * 60), [minutes]);
  const progress = 1 - secondsLeft / totalSeconds;

  const timerRef = useRef<number | null>(null);

  // Sync seconds when minutes changes (only if not running)
  useEffect(() => {
    if (!running) setSecondsLeft(minutes * 60);
  }, [minutes, running]);

  useEffect(() => {
    if (!running) return;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000) as unknown as number;
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running]);

  useEffect(() => {
    if (secondsLeft === 0 && running) {
      setRunning(false);
      // TODO: add haptics/notification here if desired
    }
  }, [secondsLeft, running]);

  const mm = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const ss = Math.floor(secondsLeft % 60)
    .toString()
    .padStart(2, '0');

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <IconButton icon="chevron-left" onPress={() => router.back()} />
        <Text variant="headlineSmall">{type === 'break' ? 'Break Session' : 'Focus Session'}</Text>
      </View>

      <Card style={{ marginBottom: 16 }}>
        <Card.Content>
          <Text variant="displaySmall" style={{ textAlign: 'center', marginBottom: 8 }}>
            {mm}:{ss}
          </Text>
          <ProgressBar progress={progress} style={{ height: 12, borderRadius: 8, marginBottom: 16 }} />

          {!running && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, justifyContent: 'center' }}>
              <TextInput
                mode="outlined"
                label="Minutes"
                value={String(minutes)}
                onChangeText={(t) => setMinutes(Math.max(1, parseInt(t || '0', 10) || 0))}
                keyboardType="numeric"
                style={{ width: 120 }}
              />
              <Button mode="contained" onPress={() => setRunning(true)}>
                Start
              </Button>
            </View>
          )}

          {running && (
            <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'center' }}>
              <Button mode="contained" onPress={() => setRunning(false)}>
                Pause
              </Button>
              <Button
                mode="outlined"
                onPress={() => {
                  setRunning(false);
                  setSecondsLeft(minutes * 60);
                }}
              >
                Reset
              </Button>
              <Button onPress={() => router.back()}>Done</Button>
            </View>
          )}
        </Card.Content>
      </Card>

      <Card>
        <Card.Content>
          <Text variant="titleMedium" style={{ marginBottom: 8 }}>Quick Presets</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Button mode="outlined" onPress={() => { setMinutes(25); setSecondsLeft(25 * 60); }}>
              25m Focus
            </Button>
            <Button mode="outlined" onPress={() => { setMinutes(50); setSecondsLeft(50 * 60); }}>
              50m Focus
            </Button>
            <Button mode="outlined" onPress={() => { setMinutes(5); setSecondsLeft(5 * 60); }}>
              5m Break
            </Button>
          </View>
        </Card.Content>
      </Card>
    </Screen>
  );
}
