import React from 'react';
import { ScrollView } from 'react-native';
import HeartRateChart from '@/src/components/HeartRateChart';
import { View } from 'react-native';
import { Text, Card, ProgressBar, List } from 'react-native-paper';
import Screen from '@/src/components/Screen';
import { useTasks } from '../context/TaskContext';
import { useSchedules } from '../context/ScheduleContext';
import { useTelemetry } from '../context/TelemetryContext';

const StatsScreen: React.FC = () => {
  const { tasks } = useTasks();
  const { schedules } = useSchedules();
  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const progress = total ? completed / total : 0;
  const { samples } = useTelemetry();
  const latest = samples.length ? samples[samples.length - 1] : undefined;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
      <Text variant="headlineSmall" style={{ marginBottom: 12 }}>Stats</Text>

      {/* Heart-rate chart */}
      <Card style={{ marginBottom: 12 }}>
        <Card.Content>
          <HeartRateChart />
        </Card.Content>
      </Card>

      {/* Latest values */}
      {latest && (
        <Card style={{ marginBottom: 12 }}>
          <Card.Content>
            <Text variant="titleMedium" style={{ marginBottom: 6 }}>Latest Reading</Text>
            <List.Item title="BPM" right={() => <Text>{latest.bpm.toFixed(1)}</Text>} />
            <List.Item title="Raw" right={() => <Text>{latest.raw}</Text>} />
            <List.Item title="Voltage" right={() => <Text>{latest.voltage.toFixed(3)} V</Text>} />
            <List.Item title="Distracted" right={() => <Text>{latest.distracted ? 'Yes' : 'No'}</Text>} />
          </Card.Content>
        </Card>
      )}

      <Card style={{ marginBottom: 12 }}>
        <Card.Content>
          <Text variant="titleMedium">Task Completion</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
            <Text variant="labelMedium" style={{ color: '#666' }}>{completed}/{total} tasks</Text>
            <Text variant="labelMedium" style={{ color: '#666' }}>{Math.round(progress * 100)}%</Text>
          </View>
          <ProgressBar progress={progress} style={{ height: 10, borderRadius: 6, marginTop: 6 }} />
        </Card.Content>
      </Card>

      <Card style={{ marginBottom: 12 }}>
        <List.Item
          title="Total Schedules"
          description="Configured routines across your week"
          left={(p) => <List.Icon {...p} icon="calendar" />}
          right={() => <Text style={{ alignSelf: 'center', paddingRight: 8 }} variant="titleMedium">{schedules.length}</Text>}
        />
      </Card>

      <Card>
        <Card.Content>
          <Text variant="titleMedium" style={{ marginBottom: 6 }}>Focus Summary</Text>
          <Text variant="bodySmall" style={{ color: '#666' }}>
            Detailed focus time charts can be added here once device session logs are integrated.
          </Text>
        </Card.Content>
      </Card>
      </ScrollView>
    </Screen>
  );
};

export default StatsScreen;
