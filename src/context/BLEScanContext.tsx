import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { BLEService, BLEDeviceInfo } from '@/src/services/BLEService';
import { Alert } from 'react-native';

type BLEScanContextType = {
  devices: BLEDeviceInfo[];
  isScanning: boolean;
  isConnected: boolean;
  currentDevice: BLEDeviceInfo | null;
  startScan: () => Promise<void>;
  stopScan: () => void;
  connectToDevice: (deviceId: string) => Promise<void>;
  disconnectDevice: () => Promise<void>;
  uploadSchedule: (payload: object) => Promise<boolean>;
};

const BLEScanContext = createContext<BLEScanContextType | undefined>(undefined);

const bleService = new BLEService();

export const BLEScanProvider = ({ children }: { children: ReactNode }) => {
  const [devices, setDevices] = useState<BLEDeviceInfo[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [currentDevice, setCurrentDevice] = useState<BLEDeviceInfo | null>(null);
  const [scanTimeout, setScanTimeout] = useState<NodeJS.Timeout | null>(null);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (scanTimeout) {
        clearTimeout(scanTimeout);
      }
      bleService.disconnect(currentDevice?.id || '');
    };
  }, [currentDevice?.id, scanTimeout]);

  const startScan = async () => {
    try {
      const hasPermission = await bleService.ensurePermissions();
      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Bluetooth and location permissions are required to scan for devices.'
        );
        return;
      }

      setIsScanning(true);
      setDevices([]);
      
      // Clear any existing timeout just in case
      if (scanTimeout) {
        clearTimeout(scanTimeout);
      }

      // Start scanning for up to 10 seconds via the service, collect unique devices
      await bleService.scanForDevices((device: BLEDeviceInfo) => {
        setDevices(prevDevices => {
          // Check if device already exists in the list
          const exists = prevDevices.some(d => d.id === device.id);
          if (!exists) {
            return [...prevDevices, device];
          }
          return prevDevices;
        });
      }, 10000);

      // When service-resolved (timer elapsed), mark scanning false
      setIsScanning(false);

    } catch (error) {
      console.error('Error starting BLE scan:', error);
      Alert.alert('Error', 'Failed to start BLE scanning');
      setIsScanning(false);
    }
  };

  const stopScan = () => {
    try {
      bleService.stopScan();
    } finally {
      setIsScanning(false);
      if (scanTimeout) {
        clearTimeout(scanTimeout);
        setScanTimeout(null);
      }
    }
  };

  const connectToDevice = async (deviceId: string) => {
    try {
      const device = devices.find(d => d.id === deviceId);
      if (!device) return;

      const connectedDevice = await bleService.connect(deviceId);
      if (connectedDevice) {
        setCurrentDevice({
          ...device,
          connected: true
        });
        setIsConnected(true);
        stopScan();
      }
    } catch (error) {
      console.error('Error connecting to device:', error);
      Alert.alert('Error', 'Failed to connect to the device');
    }
  };

  const disconnectDevice = async () => {
    if (!currentDevice) return;
    
    try {
      await bleService.disconnect(currentDevice.id);
      setCurrentDevice(null);
      setIsConnected(false);
    } catch (error) {
      console.error('Error disconnecting device:', error);
      Alert.alert('Error', 'Failed to disconnect from the device');
    }
  };

  // UUIDs for Focus Buddy device communication (replace with your actual ones if different)
  const SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
  const CHARACTERISTIC_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

  const uploadSchedule = async (payload: object): Promise<boolean> => {
    try {
      if (!currentDevice?.id) {
        Alert.alert('Not Connected', 'Please connect to your Focus Buddy device first.');
        return false;
      }
      const ok = await bleService.writeJSON(currentDevice.id, SERVICE_UUID, CHARACTERISTIC_UUID, payload);
      if (!ok) {
        Alert.alert('Upload Failed', 'Could not send the schedule to the device.');
        return false;
      }
      return true;
    } catch (e) {
      console.error('Upload error', e);
      Alert.alert('Error', 'Unexpected error while uploading schedule.');
      return false;
    }
  };

  return (
    <BLEScanContext.Provider
      value={{
        devices,
        isScanning,
        isConnected,
        currentDevice,
        startScan,
        stopScan,
        connectToDevice,
        disconnectDevice,
        uploadSchedule,
      }}
    >
      {children}
    </BLEScanContext.Provider>
  );
};

export const useBLEScan = (): BLEScanContextType => {
  const context = useContext(BLEScanContext);
  if (context === undefined) {
    throw new Error('useBLEScan must be used within a BLEScanProvider');
  }
  return context;
};
