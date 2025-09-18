import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, HelperText, Switch, Text, TextInput, Card, Divider, Chip } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRouter } from 'expo-router';
import { RootStackParamList, Schedule } from '../types';
import { useSchedules } from '../context/ScheduleContext';
import Screen from '@/src/components/Screen';

export type AddEditScheduleScreenProps = NativeStackScreenProps<RootStackParamList, 'AddEditSchedule'>;

const AddEditScheduleScreen: React.FC<AddEditScheduleScreenProps> = ({ route, navigation }) => {
  const router = useRouter();
  const { scheduleId } = route.params || {};
  const { getSchedule, addSchedule, updateSchedule } = useSchedules();
  const existing = useMemo(() => (scheduleId ? getSchedule(scheduleId) : undefined), [scheduleId, getSchedule]);

  const [title, setTitle] = useState(existing?.title ?? '');
  const [activityType, setActivityType] = useState<Schedule['activityType']>(existing?.activityType ?? 'focus');
  const [startTime, setStartTime] = useState(existing ? toTime(existing.startTime) : '10:00');
  const [endTime, setEndTime] = useState(existing ? toTime(existing.endTime) : '11:00');
  const [isActive, setIsActive] = useState(existing?.isActive ?? true);
  const [description, setDescription] = useState(existing?.description ?? '');

  const invalid = !title || !isValidTime(startTime) || !isValidTime(endTime);

  const goBack = () => {
    if (navigation && typeof (navigation as any).goBack === 'function') {
      // Native stack navigation available
      (navigation as any).goBack();
    } else {
      // Fallback for Expo Router screens
      router.back();
    }
  };

  const onSave = async () => {
    const now = new Date();
    const s = parseTime(startTime, now);
    const e = parseTime(endTime, now);
    if (scheduleId && existing) {
      await updateSchedule(scheduleId, {
        title,
        activityType,
        startTime: s,
        endTime: e,
        isActive,
        description,
      });
    } else {
      await addSchedule({
        id: '', // omitted by type, filled in provider
        title,
        activityType,
        startTime: s,
        endTime: e,
        isActive,
        description,
        daysOfWeek: [],
      } as any);
    }
    goBack();
  };

  return (
    <Screen padded={false}>
      <Card style={{ margin: 16 }}>
        <Card.Content>
          <Text variant="titleMedium" style={{ marginBottom: 12 }}>{scheduleId ? 'Edit Schedule' : 'New Schedule'}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
            <Chip
              icon="clock"
              onPress={() => {
                const now = new Date();
                const end = new Date(now.getTime() + 25 * 60 * 1000);
                setActivityType('focus');
                setStartTime(toTime(now));
                setEndTime(toTime(end));
                setTitle((t) => t || 'Quick Focus 25m');
              }}
            >
              Quick Focus 25m
            </Chip>
            <Chip
              icon="clock"
              onPress={() => {
                const now = new Date();
                const end = new Date(now.getTime() + 50 * 60 * 1000);
                setActivityType('focus');
                setStartTime(toTime(now));
                setEndTime(toTime(end));
                setTitle((t) => t || 'Deep Focus 50m');
              }}
            >
              Deep Focus 50m
            </Chip>
            <Chip
              icon="coffee"
              onPress={() => {
                const now = new Date();
                const end = new Date(now.getTime() + 5 * 60 * 1000);
                setActivityType('break');
                setStartTime(toTime(now));
                setEndTime(toTime(end));
                setTitle((t) => t || 'Short Break 5m');
              }}
            >
              Short Break 5m
            </Chip>
          </View>
          <TextInput label="Title" value={title} onChangeText={setTitle} style={{ marginBottom: 8 }} />
          <HelperText type="info">Activity type: focus, break, meeting, other</HelperText>
          <TextInput label="Activity Type" value={activityType} onChangeText={(t) => setActivityType((t as any) || 'focus')} style={{ marginBottom: 12 }} />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TextInput style={{ flex: 1 }} label="Start (HH:mm)" value={startTime} onChangeText={setStartTime} />
            <TextInput style={{ flex: 1 }} label="End (HH:mm)" value={endTime} onChangeText={setEndTime} />
          </View>
          <TextInput label="Description" value={description} onChangeText={setDescription} multiline style={{ marginTop: 12 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
            <Text>Active</Text>
            <Switch value={isActive} onValueChange={setIsActive} />
          </View>
        </Card.Content>
        <Divider />
        <Card.Actions>
          <Button onPress={goBack}>Cancel</Button>
          <Button mode="contained" onPress={onSave} disabled={invalid}>
            Save
          </Button>
        </Card.Actions>
      </Card>
    </Screen>
  );
};

function isValidTime(v: string) {
  return /^\d{2}:\d{2}$/.test(v);
}

function toTime(d: Date) {
  const hh = `${d.getHours()}`.padStart(2, '0');
  const mm = `${d.getMinutes()}`.padStart(2, '0');
  return `${hh}:${mm}`;
}

function parseTime(v: string, base: Date) {
  const [hh, mm] = v.split(':').map(Number);
  const d = new Date(base);
  d.setHours(hh, mm, 0, 0);
  return d;
}

export default AddEditScheduleScreen;
