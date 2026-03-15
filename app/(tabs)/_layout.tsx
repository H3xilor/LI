import { Tabs } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DatabaseProvider } from '@/contexts/DatabaseContext';
import ParallaxScrollView from '@/components/parallax-scroll-view';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <DatabaseProvider>
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
          <Tabs
            screenOptions={{
              tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
              headerShown: false,
              tabBarButton: HapticTab,
              tabBarStyle: {
                backgroundColor: Colors[colorScheme ?? 'light'].background,
              }
            }}>
            <Tabs.Screen
              name="index"
              options={{
                title: 'Acasă',
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
              }}
            />
            <Tabs.Screen
              name="cai"
              options={{
                title: 'Cai',
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="heart.fill" color={color} />,
              }}
            />
            <Tabs.Screen
              name="antrenamente"
              options={{
                title: 'Antrenamente',
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="figure.walk" color={color} />,
              }}
            />
            <Tabs.Screen
              name="competitii"
              options={{
                title: 'Competiții',
                tabBarIcon: ({ color }) => <IconSymbol size={28} name="star.fill" color={color} />,
              }}
            />
          </Tabs>
        </SafeAreaView>
      </DatabaseProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
});
