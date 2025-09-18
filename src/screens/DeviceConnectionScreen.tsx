import React from 'react';
import { View, FlatList } from 'react-native';
import { ActivityIndicator, Button, Card, List, Text } from 'react-native-paper';
import { useDevice } from '../context/DeviceContext';
import Screen from '@/src/components/Screen';

const DeviceConnectionScreen: React.FC = () => {
  const { scanning, devices, startScan, connect, connectedDevice } = useDevice();

  return (
    <Screen padded={false}>
      <View style={{ padding: 16 }}>
        <Text variant="headlineSmall" style={{ marginBottom: 6 }}>Device Connection</Text>
        <Text variant="bodySmall" style={{ color: '#666', marginBottom: 12 }}>
          Make sure Bluetooth and Location are enabled. Keep your Focus Buddy nearby.
        </Text>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Button mode="contained" onPress={startScan} disabled={scanning}>
            {scanning ? 'Scanning...' : 'Scan for Devices'}
          </Button>
          {scanning && <ActivityIndicator />}
        </View>
      </View>

      {connectedDevice && (
        <Card style={{ marginHorizontal: 16, marginBottom: 8 }}>
          <Card.Title
            title={connectedDevice.name || 'Connected device'}
            subtitle={connectedDevice.id}
            left={(p) => <List.Icon {...p} icon="bluetooth-connect" />}
          />
        </Card>
      )}

      <FlatList
        data={devices}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <List.Item
            title={item.name || 'Unnamed'}
            description={item.id}
            left={(p) => <List.Icon {...p} icon={item.connected ? 'bluetooth-connect' : 'bluetooth'} />}
            right={(p) => (
              <Button onPress={() => connect(item.id)} disabled={!!connectedDevice && connectedDevice.id !== item.id}>
                {connectedDevice?.id === item.id ? 'Connected' : 'Connect'}
              </Button>
            )}
          />
        )}
        ListEmptyComponent={() => (
          <Card style={{ margin: 16 }}>
            <Card.Content>
              <Text variant="titleSmall" style={{ marginBottom: 6 }}>No devices found</Text>
              <Text variant="bodySmall" style={{ color: '#666' }}>
                Tap Scan to search. If nothing appears, restart Bluetooth and try again.
              </Text>
            </Card.Content>
          </Card>
        )}
      />
    </Screen>
  );
};

export default DeviceConnectionScreen;
