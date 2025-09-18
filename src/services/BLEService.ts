// BLE service abstraction. In Expo managed workflow, you need a Dev Client to use react-native-ble-plx.
// We'll design the interface and provide a mock fallback for development in web/simulator.
import { BleManager, Device, Characteristic, Subscription } from 'react-native-ble-plx';
import { Platform, PermissionsAndroid } from 'react-native';
import { encode as b64encode, decode as b64decode } from 'base-64';

// Shared UUIDs with ESP32 firmware (GATT Peripheral)
export const FOCUSBUDDY_SERVICE_UUID = '12345678-1234-5678-1234-56789abcdef0';
export const FOCUSBUDDY_DATA_CHAR_UUID = '12345678-1234-5678-1234-56789abcdef1';
export const FOCUSBUDDY_COMMAND_CHAR_UUID = '12345678-1234-5678-1234-56789abcdef2';

export type BLEDeviceInfo = {
  id: string;
  name?: string | null;
  connected: boolean;
};

export class BLEService {
  private manager: BleManager | null = null;
  private monitors: Record<string, Subscription> = {};

  constructor() {
    try {
      this.manager = new BleManager();
    } catch (e) {
      console.warn('BleManager not available (Dev Client required). Using mock.', e);
      this.manager = null;
    }
  }

  async ensurePermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const sdk = Platform.Version as number;
      if (sdk >= 31) {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        ]);
        return Object.values(granted).every(v => v === PermissionsAndroid.RESULTS.GRANTED);
      } else {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
    }
    // iOS permissions handled via Info.plist strings
    return true;
  }

  scanForDevices(onDevice: (d: BLEDeviceInfo) => void, durationMs = 5000): Promise<void> {
    if (!this.manager) return Promise.resolve();

    return new Promise((resolve) => {
      const subscription = this.manager!.onStateChange((state: string) => {
        if (state === 'PoweredOn') {
          this.manager!.startDeviceScan(null, { allowDuplicates: false }, (error: Error | null, device: Device | null) => {
            if (error) {
              console.warn('Scan error', error);
              return;
            }
            if (device) {
              onDevice({ id: device.id, name: device.name, connected: false });
            }
          });

          setTimeout(() => {
            this.manager!.stopDeviceScan();
            subscription.remove();
            resolve();
          }, durationMs);
        }
      }, true);
    });
  }

  // Public method to stop scanning immediately
  stopScan(): void {
    try {
      this.manager?.stopDeviceScan();
    } catch (e) {
      console.warn('stopScan error', e);
    }
  }

  async connect(id: string): Promise<Device | null> {
    if (!this.manager) return null;
    try {
      const device = await this.manager.connectToDevice(id, { timeout: 10000 });
      await device.discoverAllServicesAndCharacteristics();
      return device;
    } catch (e) {
      console.warn('Connect error', e);
      return null;
    }
  }

  // Connect and request a larger MTU on Android to support larger JSON payloads
  async connectAndSetup(id: string, androidMtu: number = 185): Promise<Device | null> {
    const device = await this.connect(id);
    if (!device) return null;
    try {
      if (Platform.OS === 'android') {
        await device.requestMTU(androidMtu);
      }
    } catch (e) {
      console.warn('requestMTU error', e);
    }
    return device;
  }

  /**
   * Subscribe to streaming telemetry JSON emitted by the ESP32.
   * Returns a Subscription; call remove() on it or use unsubscribeFromData
   * to stop listening.
   */
  subscribeToData(deviceId: string, onData: (data: any) => void): Subscription | null {
    if (!this.manager) return null;
    const sub = this.manager.monitorCharacteristicForDevice(
      deviceId,
      FOCUSBUDDY_SERVICE_UUID,
      FOCUSBUDDY_DATA_CHAR_UUID,
      (error, characteristic) => {
        if (error) {
          console.warn('monitor error', error);
          return;
        }
        if (!characteristic?.value) return;
        try {
          const decoded = JSON.parse(b64decode(characteristic.value));
          onData(decoded);
        } catch (e) {
          console.warn('JSON parse error', e);
        }
      }
    );
    this.monitors[deviceId] = sub;
    return sub;
  }

  unsubscribeFromData(deviceId: string): void {
    const sub = this.monitors[deviceId];
    try {
      sub?.remove();
    } catch (e) {
      console.warn('unsubscribe error', e);
    }
    delete this.monitors[deviceId];
  }

  async disconnect(id: string): Promise<void> {
    if (!this.manager) return;
    try {
      const device = await this.manager.devices([id]);
      if (device && device[0]) {
        await device[0].cancelConnection();
      }
    } catch (e) {
      console.warn('Disconnect error', e);
    }
  }

  // Placeholder UUIDs; replace with your device's service/characteristic IDs
  async writeJSON(
    deviceId: string,
    serviceUUID: string,
    characteristicUUID: string,
    json: object
  ): Promise<boolean> {
    if (!this.manager) return false;
    try {
      const payload = b64encode(JSON.stringify(json));
      await this.manager.writeCharacteristicWithResponseForDevice(
        deviceId,
        serviceUUID,
        characteristicUUID,
        payload
      );
      return true;
    } catch (e) {
      console.warn('writeJSON error', e);
      return false;
    }
  }

  async readJSON(
    deviceId: string,
    serviceUUID: string,
    characteristicUUID: string
  ): Promise<any | null> {
    if (!this.manager) return null;
    try {
      const c: Characteristic = await this.manager.readCharacteristicForDevice(
        deviceId,
        serviceUUID,
        characteristicUUID
      );
      const value = c.value ? b64decode(c.value) : null;
      return value ? JSON.parse(value) : null;
    } catch (e) {
      console.warn('readJSON error', e);
      return null;
    }
  }
}
