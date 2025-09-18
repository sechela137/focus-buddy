import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { BleManager, Device, Characteristic } from 'react-native-ble-plx';
import { BLEService } from '@/src/services/BLEService';

// Replace these with your actual service and characteristic UUIDs
export const SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
export const CHARACTERISTIC_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

type BLEDeviceState = {
  isLoading: boolean;
  isConnected: boolean;
  device: Device | null;
  error: string | null;
};

export const useBLEDevice = () => {
  const [state, setState] = useState<BLEDeviceState>({
    isLoading: false,
    isConnected: false,
    device: null,
    error: null,
  });

  const [bleManager] = useState<BleManager | null>(() => {
    try {
      return new BleManager();
    } catch (error) {
      console.warn('Failed to initialize BleManager', error);
      return null;
    }
  });

  const bleService = new BLEService();

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (state.device) {
        bleService.disconnect(state.device.id).catch(console.error);
      }
      bleManager?.destroy();
    };
  }, [state.device, bleManager]);

  const connectToDevice = useCallback(
    async (deviceId: string) => {
      if (!bleManager) {
        setState((prev) => ({
          ...prev,
          error: 'Bluetooth not available on this device',
        }));
        return false;
      }

      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        // Connect to the device
        const device = await bleService.connect(deviceId);
        if (!device) throw new Error('Failed to connect to device');

        // Discover services and characteristics
        await device.discoverAllServicesAndCharacteristics();

        setState({
          isLoading: false,
          isConnected: true,
          device,
          error: null,
        });

        return true;
      } catch (error) {
        console.error('Connection error:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to connect to device';
        setState((prev) => ({
          ...prev,
          isLoading: false,
          isConnected: false,
          error: errorMessage,
        }));
        Alert.alert('Connection Error', errorMessage);
        return false;
      }
    },
    [bleManager, bleService]
  );

  const disconnectDevice = useCallback(async () => {
    if (state.device) {
      try {
        await bleService.disconnect(state.device.id);
      } catch (error) {
        console.error('Disconnection error:', error);
      } finally {
        setState({
          isLoading: false,
          isConnected: false,
          device: null,
          error: null,
        });
      }
    }
  }, [state.device, bleService]);

  const sendData = useCallback(
    async (data: string): Promise<boolean> => {
      if (!state.isConnected || !state.device) {
        Alert.alert('Not Connected', 'Please connect to a device first');
        return false;
      }

      try {
        // Convert string to base64 as required by react-native-ble-plx
        const base64Data = Buffer.from(data).toString('base64');
        
        await state.device.writeCharacteristicWithResponseForService(
          SERVICE_UUID,
          CHARACTERISTIC_UUID,
          base64Data
        );
        
        return true;
      } catch (error) {
        console.error('Send data error:', error);
        const errorMessage =
          error instanceof Error ? error.message : 'Failed to send data';
        Alert.alert('Send Error', errorMessage);
        return false;
      }
    },
    [state.isConnected, state.device]
  );

  const readData = useCallback(async (): Promise<string | null> => {
    if (!state.isConnected || !state.device) {
      Alert.alert('Not Connected', 'Please connect to a device first');
      return null;
    }

    try {
      const characteristic = await state.device.readCharacteristicForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID
      );
      
      // Convert from base64 to string
      return characteristic.value ? Buffer.from(characteristic.value, 'base64').toString() : null;
    } catch (error) {
      console.error('Read data error:', error);
      const errorMessage =
        error instanceof Error ? error.message : 'Failed to read data';
      Alert.alert('Read Error', errorMessage);
      return null;
    }
  }, [state.isConnected, state.device]);

  return {
    ...state,
    connectToDevice,
    disconnectDevice,
    sendData,
    readData,
  };
};

export default useBLEDevice;
