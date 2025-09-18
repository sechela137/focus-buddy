import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { View } from 'react-native';
import { Button, Divider, List, Snackbar, Text, Card } from 'react-native-paper';
import { useDevice } from '../context/DeviceContext';
import { useSchedules } from '../context/ScheduleContext';
import { useRouter } from 'expo-router';
import Screen from '@/src/components/Screen';

const ProfileScreen: React.FC = () => {
  const { connectedDevice, disconnect, uploadSchedules, downloadSchedules } = useDevice();
  const { schedules, addSchedule } = useSchedules();
  const router = useRouter();
  const [snack, setSnack] = useState<string | null>(null);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>
      <Card style={{ margin: 16, marginBottom: 8 }}>
        <List.Item title="User" description="john.doe@example.com" left={(p) => <List.Icon {...p} icon="account" />} />
      </Card>

      <Card style={{ marginHorizontal: 16, marginBottom: 8 }}>
        <List.Item
          title="Device"
          description={connectedDevice ? (connectedDevice.name || connectedDevice.id) : 'Not connected'}
          left={(p) => <List.Icon {...p} icon="bluetooth" />}
          right={(p) => connectedDevice ? <Button onPress={disconnect}>Disconnect</Button> : null}
        />
        <Divider />
        <View style={{ paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', gap: 12 }}>
          <Button mode="contained" onPress={() => router.push('/device-connection' as any)}>Open Device Connection</Button>
        </View>
      </Card>

      <Card style={{ marginHorizontal: 16, marginBottom: 8 }}>
        <List.Item
          title="Schedules"
          description={`Total: ${schedules.length}`}
          left={(p) => <List.Icon {...p} icon="calendar" />}
        />
        <Divider />
        <View style={{ paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', gap: 12 }}>
          <Button
            mode="contained"
            onPress={async () => {
              const ok = await uploadSchedules(schedules);
              setSnack(ok ? 'Schedules uploaded to device' : 'Upload failed (check connection)');
            }}
            disabled={!connectedDevice}
          >
            Upload to Device
          </Button>
          <Button
            mode="outlined"
            onPress={async () => {
              const res = await downloadSchedules();
              if (res && res.length) {
                // naive merge: append downloaded schedules
                for (const s of res) {
                  await addSchedule({ ...s, id: '', startTime: new Date(s.startTime), endTime: new Date(s.endTime) } as any);
                }
                setSnack('Schedules downloaded and added');
              } else {
                setSnack('No schedules received');
              }
            }}
            disabled={!connectedDevice}
          >
            Download
          </Button>
        </View>
      </Card>

      <View style={{ padding: 16 }}>
        <Text variant="bodySmall" style={{ color: '#777' }}>
          Manage your account, device connection, and schedule syncing here.
        </Text>
      </View>
      <Snackbar visible={!!snack} onDismiss={() => setSnack(null)} duration={2000}>
        {snack}
      </Snackbar>
      </ScrollView>
    </Screen>
  );
};

export default ProfileScreen;
