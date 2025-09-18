import React from 'react';
import { View, FlatList } from 'react-native';
import { Button, FAB, List, Text, Chip, Card } from 'react-native-paper';
import { useSchedules } from '../context/ScheduleContext';
import { format } from 'date-fns';
import { useRouter } from 'expo-router';
import Screen from '@/src/components/Screen';

const TasksScreen: React.FC = () => {
  const { schedules } = useSchedules();
  const router = useRouter();
  const [filter, setFilter] = React.useState<'all' | 'active' | 'inactive'>('all');

  const filtered = React.useMemo(() => {
    if (filter === 'active') return schedules.filter(s => s.isActive);
    if (filter === 'inactive') return schedules.filter(s => !s.isActive);
    return schedules;
  }, [schedules, filter]);

  return (
    <Screen padded={false}>
      {/* Header */}
      <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 }}>
        <Text variant="headlineSmall">Schedules</Text>
        <Text variant="bodySmall" style={{ color: '#666', marginTop: 4 }}>
          {filtered.length} {filtered.length === 1 ? 'item' : 'items'} • {filter === 'all' ? 'All' : filter === 'active' ? 'Active' : 'Inactive'}
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <Chip selected={filter === 'all'} onPress={() => setFilter('all')}>
            All
          </Chip>
          <Chip selected={filter === 'active'} onPress={() => setFilter('active')}>
            Active
          </Chip>
          <Chip selected={filter === 'inactive'} onPress={() => setFilter('inactive')}>
            Inactive
          </Chip>
        </View>
      </View>

      {schedules.length === 0 ? (
        <Card style={{ margin: 16 }}>
          <Card.Content>
            <Text variant="titleSmall" style={{ marginBottom: 8 }}>No schedules yet</Text>
            <Text variant="bodySmall" style={{ color: '#666', marginBottom: 12 }}>
              Create your first schedule to plan focused sessions throughout your day.
            </Text>
            <Button mode="contained" onPress={() => router.push('/add-edit-schedule' as any)}>Add your first schedule</Button>
          </Card.Content>
        </Card>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <List.Item
              title={item.title}
              description={`${format(item.startTime, 'HH:mm')} - ${format(item.endTime, 'HH:mm')}  •  ${item.activityType}`}
              onPress={() => router.push({ pathname: '/schedule-detail', params: { scheduleId: item.id } } as any)}
              left={props => <List.Icon {...props} icon={item.isActive ? 'check-circle' : 'clock-outline'} />}
              right={props => (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Chip compact>{item.isActive ? 'Active' : 'Off'}</Chip>
                </View>
              )}
            />
          )}
        />
      )}
      <FAB
        icon="plus"
        style={{ position: 'absolute', right: 16, bottom: 16 }}
        onPress={() => router.push('/add-edit-schedule' as any)}
      />
    </Screen>
  );
}
;

export default TasksScreen;
