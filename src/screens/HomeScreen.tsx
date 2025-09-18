import React from 'react';
import { ScrollView } from 'react-native';
import { View } from 'react-native';
import { Button, Text, Card, List, Divider, Chip, ProgressBar } from 'react-native-paper';
import { useDevice } from '../context/DeviceContext';
import { useRouter } from 'expo-router';
import Screen from '@/src/components/Screen';
import { useSchedules } from '../context/ScheduleContext';
import { useTasks } from '../context/TaskContext';
import { format } from 'date-fns';

const HomeScreen: React.FC = () => {
  const router = useRouter();
  const { connectedDevice } = useDevice();

  const { schedules } = useSchedules();
  const { tasks } = useTasks();

  const today = new Date();
  const todaysSchedules = schedules
    .filter(s => {
      // if daysOfWeek is empty, assume every day; otherwise match today's day
      const day = today.getDay();
      const runsToday = !s.daysOfWeek || s.daysOfWeek.length === 0 || s.daysOfWeek.includes(day);
      return s.isActive && runsToday;
    })
    .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
    .slice(0, 4);

  const completed = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progress = totalTasks ? completed / totalTasks : 0;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
      {/* Greeting */}
      <View style={{ marginBottom: 12 }}>
        <Text variant="headlineSmall">Good {today.getHours() < 12 ? 'morning' : today.getHours() < 18 ? 'afternoon' : 'evening'}</Text>
        <Text variant="bodyMedium" style={{ color: '#666', marginTop: 4 }}>
          {format(today, 'EEEE, MMM d')}
        </Text>
      </View>

      {/* Device status card */}
      <Card style={{ marginBottom: 16 }}>
        <Card.Title
          title={connectedDevice ? (connectedDevice.name || 'Connected device') : 'No device connected'}
          subtitle={connectedDevice ? connectedDevice.id : 'Connect to your Focus Buddy to sync schedules'}
          left={(props) => <List.Icon {...props} icon={connectedDevice ? 'bluetooth-connect' : 'bluetooth'} />}
        />
        <Card.Actions style={{ paddingHorizontal: 8, paddingBottom: 8 }}>
          {connectedDevice ? (
            <Button mode="outlined" onPress={() => router.push('/device-connection' as any)}>Manage</Button>
          ) : (
            <Button mode="contained" onPress={() => router.push('/device-connection' as any)}>Connect Device</Button>
          )}
          <Button onPress={() => router.push('/(tabs)/profile' as any)}>Profile</Button>
        </Card.Actions>
      </Card>

      {/* Quick Actions */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        <Chip icon="plus" onPress={() => router.push('/add-edit-schedule' as any)}>
          New Schedule
        </Chip>
        <Chip icon="format-list-bulleted" onPress={() => router.push('/(tabs)/tasks' as any)}>
          View Tasks
        </Chip>
        <Chip icon="chart-line" onPress={() => router.push('/(tabs)/stats' as any)}>
          Stats
        </Chip>
        <Chip icon="clock-start" onPress={() => {/* reserved for future focus session */}}>
          Start Focus
        </Chip>
      </View>

      {/* Focus Session */}
      <Card style={{ marginBottom: 16 }}>
        <Card.Content>
          <Text variant="titleMedium" style={{ marginBottom: 8 }}>Focus Session</Text>
          <Text variant="bodySmall" style={{ color: '#666', marginBottom: 12 }}>
            Start a timed focus session. You'll get a gentle reminder when time's up.
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip icon="clock" onPress={() => router.push({ pathname: '/session', params: { minutes: '25' } } as any)}>
              25m Focus
            </Chip>
            <Chip icon="clock" onPress={() => router.push({ pathname: '/session', params: { minutes: '50' } } as any)}>
              50m Focus
            </Chip>
            <Chip icon="coffee" onPress={() => router.push({ pathname: '/session', params: { minutes: '5', type: 'break' } } as any)}>
              5m Break
            </Chip>
            <Button mode="outlined" onPress={() => router.push('/session' as any)}>
              Custom
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Tasks summary */}
      <Card style={{ marginBottom: 16 }}>
        <Card.Content>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text variant="titleMedium">Today's Progress</Text>
            <Text variant="labelMedium" style={{ color: '#666' }}>{completed}/{totalTasks} tasks</Text>
          </View>
          <ProgressBar progress={progress} style={{ height: 10, borderRadius: 6 }} />
        </Card.Content>
        <Card.Actions>
          <Button onPress={() => router.push('/(tabs)/tasks' as any)}>Manage Tasks</Button>
        </Card.Actions>
      </Card>

      {/* Today's schedules */}
      <Text variant="titleMedium" style={{ marginBottom: 8 }}>Today's Schedules</Text>
      {todaysSchedules.length === 0 ? (
        <View style={{ paddingVertical: 12 }}>
          <Text variant="bodyMedium" style={{ color: '#666' }}>No active schedules for today.</Text>
        </View>
      ) : (
        <Card>
          <List.Section>
            {todaysSchedules.map((s, idx) => (
              <View key={s.id}>
                <List.Item
                  title={s.title}
                  description={`${format(s.startTime, 'HH:mm')} - ${format(s.endTime, 'HH:mm')}  •  ${s.activityType}`}
                  left={(p) => <List.Icon {...p} icon={s.isActive ? 'check-circle' : 'clock-outline'} />}
                  onPress={() => router.push({ pathname: '/schedule-detail', params: { scheduleId: s.id } } as any)}
                />
                {idx < todaysSchedules.length - 1 ? <Divider /> : null}
              </View>
            ))}
          </List.Section>
        </Card>
      )}
      </ScrollView>
    </Screen>
  );
}

export default HomeScreen;
