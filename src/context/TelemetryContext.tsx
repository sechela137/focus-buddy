import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BLEService, FOCUSBUDDY_DATA_CHAR_UUID, FOCUSBUDDY_SERVICE_UUID } from '../services/BLEService';
import { useDevice } from './DeviceContext';
import { Subscription } from 'react-native-ble-plx';

export interface TelemetrySample {
  ts: number; // epoch millis
  bpm: number;
  raw: number;
  voltage: number;
  distracted?: boolean;
}

interface TelemetryContextType {
  samples: TelemetrySample[];
}

const TelemetryContext = createContext<TelemetryContextType>({ samples: [] });

export const TelemetryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { connectedDevice } = useDevice();
  const [samples, setSamples] = useState<TelemetrySample[]>([]);

  // Keep one BLEService instance here
  const ble = useMemo(() => new BLEService(), []);

  useEffect(() => {
    let sub: Subscription | null = null;
    if (connectedDevice) {
      // Subscribe to streaming data
      sub = ble.subscribeToData(connectedDevice.id, (data: any) => {
        if (data && typeof data.bpm === 'number') {
          const s: TelemetrySample = {
            ts: data.ts || Date.now(),
            bpm: data.bpm,
            raw: data.raw,
            voltage: data.voltage,
            distracted: data.distracted,
          };
          setSamples(prev => {
            const arr = [...prev, s];
            // keep last 120 samples (~1 minute at 0.5s interval)
            return arr.slice(Math.max(0, arr.length - 120));
          });
        }
      });
    }
    return () => {
      // Cleanup subscription on unmount or disconnect
      sub?.remove();
    };
  }, [connectedDevice, ble]);

  return (
    <TelemetryContext.Provider value={{ samples }}>
      {children}
    </TelemetryContext.Provider>
  );
};

export const useTelemetry = () => useContext(TelemetryContext);
