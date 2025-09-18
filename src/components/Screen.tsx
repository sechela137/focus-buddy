import React from 'react';
import { View, ViewProps } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type ScreenProps = ViewProps & {
  children: React.ReactNode;
  padded?: boolean;
};

export default function Screen({ children, style, padded = true, ...rest }: ScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View
        style={[
          { flex: 1, paddingBottom: Math.max(insets.bottom, 10) },
          padded ? { paddingHorizontal: 16, paddingTop: 16 } : null,
          style,
        ]}
        {...rest}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}
