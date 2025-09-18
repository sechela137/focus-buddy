import React from 'react';
import { View } from 'react-native';
import { Button, List, Text } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { useSchedules } from '../context/ScheduleContext';
import { format } from 'date-fns';

export type ScheduleDetailScreenProps = NativeStackScreenProps<RootStackParamList, 'ScheduleDetail'>;

const ScheduleDetailScreen: React.FC<ScheduleDetailScreenProps> = ({ route, navigation }) => {
  const { scheduleId } = route.params;
  const { getSchedule } = useSchedules();
  const schedule = getSchedule(scheduleId);

  if (!schedule) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text>Schedule not found.</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <List.Section>
        <List.Item title="Title" description={schedule.title} />
        <List.Item title="Activity" description={schedule.activityType} />
        <List.Item title="Time" description={`${format(schedule.startTime, 'HH:mm')} - ${format(schedule.endTime, 'HH:mm')}`} />
        <List.Item title="Active" description={schedule.isActive ? 'Yes' : 'No'} />
        {schedule.description ? <List.Item title="Description" description={schedule.description} /> : null}
      </List.Section>
      <View style={{ padding: 16, gap: 12 }}>
        <Button mode="contained" onPress={() => navigation.navigate('AddEditSchedule', { scheduleId })}>Edit</Button>
        <Button mode="outlined" onPress={() => navigation.goBack()}>Back</Button>
      </View>
    </View>
  );
};

export default ScheduleDetailScreen;
