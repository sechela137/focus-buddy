import React, { createContext, useContext, useMemo, useState } from 'react';
import { BLEService, BLEDeviceInfo } from '../services/BLEService';
import { Schedule } from '../types';

interface DeviceContextType {
  scanning: boolean;
  devices: BLEDeviceInfo[];
  connectedDevice?: BLEDeviceInfo;
  startScan: () => Promise<void>;
  connect: (id: string) => Promise<boolean>;
  disconnect: () => Promise<void>;
  uploadSchedules: (schedules: Schedule[]) => Promise<boolean>;
  downloadSchedules: () => Promise<Schedule[] | null>;
}

const DeviceContext = createContext<DeviceContextType | undefined>(undefined);

import { FOCUSBUDDY_SERVICE_UUID, FOCUSBUDDY_COMMAND_CHAR_UUID } from '../services/BLEService';

// Alias for clarity in this context
const SERVICE_UUID = FOCUSBUDDY_SERVICE_UUID;
const SCHEDULES_CHARACTERISTIC_UUID = FOCUSBUDDY_COMMAND_CHAR_UUID;

export const DeviceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ble = useMemo(() => new BLEService(), []);
  const [scanning, setScanning] = useState(false);
  const [devices, setDevices] = useState<BLEDeviceInfo[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<BLEDeviceInfo | undefined>();

  const startScan = async () => {
    setDevices([]);
    setScanning(true);
    try {
      const ok = await ble.ensurePermissions();
      if (!ok) {
        console.warn('Bluetooth permissions not granted');
        return;
      }
      await ble.scanForDevices((d) => {
        setDevices(prev => {
          if (prev.find(p => p.id === d.id)) return prev;
          return [...prev, d];
        });
      }, 5000);
    } finally {
      setScanning(false);
    }
  };

  const connect = async (id: string) => {
    const device = await ble.connect(id);
    if (device) {
      const info: BLEDeviceInfo = { id: device.id, name: device.name, connected: true };
      setConnectedDevice(info);
      return true;
    }
    return false;
  };

  const disconnect = async () => {
    if (!connectedDevice) return;
    await ble.disconnect(connectedDevice.id);
    setConnectedDevice(undefined);
  };

  const uploadSchedules = async (schedules: Schedule[]) => {
    if (!connectedDevice) return false;
    const json = { schedules };
    return ble.writeJSON(connectedDevice.id, SERVICE_UUID, SCHEDULES_CHARACTERISTIC_UUID, json);
  };

  const downloadSchedules = async () => {
    if (!connectedDevice) return null;
    const data = await ble.readJSON(connectedDevice.id, SERVICE_UUID, SCHEDULES_CHARACTERISTIC_UUID);
    if (data && Array.isArray(data.schedules)) {
      return data.schedules as Schedule[];
    }
    return null;
  };

  return (
    <DeviceContext.Provider
      value={{ scanning, devices, connectedDevice, startScan, connect, disconnect, uploadSchedules, downloadSchedules }}
    >
      {children}
    </DeviceContext.Provider>
  );
};

export const useDevice = () => {
  const ctx = useContext(DeviceContext);
  if (!ctx) throw new Error('useDevice must be used within DeviceProvider');
  return ctx;
};
