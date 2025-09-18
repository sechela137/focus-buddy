import React from 'react';
import { View } from 'react-native';
import { Text, Card, ProgressBar, List } from 'react-native-paper';
import Screen from '@/src/components/Screen';
import { useTasks } from '../context/TaskContext';
import { useSchedules } from '../context/ScheduleContext';

const StatsScreen: React.FC = () => {
  const { tasks } = useTasks();
  const { schedules } = useSchedules();
  const completed = tasks.filter(t => t.completed).length;
  const total = tasks.length;
  const progress = total ? completed / total : 0;

  return (
    <Screen>
      <Text variant="headlineSmall" style={{ marginBottom: 12 }}>Stats</Text>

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
    </Screen>
  );
};

export default StatsScreen;
