import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Linking, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { DarkTheme, DefaultTheme, NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import * as ExpoNotifications from 'expo-notifications';
import Splash from './src/Splash';
import Legal from './src/screens/Legal';
import Gallery from './src/screens/Gallery';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './src/auth';
import { registerPush } from './src/push';
import { checkUpdate, skipCode, skippedCode } from './src/update';
import { Background, ThemeProvider, useTheme } from './src/theme';
import Home from './src/screens/Home';
import More from './src/screens/More';
import About from './src/screens/About';
import Contact from './src/screens/Contact';
import Prayers from './src/screens/Prayers';
import Account from './src/screens/Account';
import Admin from './src/screens/Admin';
import AppSettings from './src/screens/AppSettings';
import Members from './src/screens/Members';
import Giving from './src/screens/Giving';
import AboutApp from './src/screens/AboutApp';
import Help from './src/screens/Help';
import Chats from './src/screens/Chats';
import Chat from './src/screens/Chat';
import Choir from './src/screens/Choir';
import Logs from './src/screens/Logs';
import Search from './src/screens/Search';
import ErrorBoundary from './src/ErrorBoundary';
import { installErrorLogging } from './src/errors';
import Notifications from './src/screens/Notifications';
import * as L from './src/screens/Lists';

installErrorLogging();

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const icons: Record<string, any> = { Nyumbani: 'home', Ratiba: 'time', Matangazo: 'megaphone', Idara: 'people', Zaidi: 'menu' };
const tabKeys: Record<string, string> = { Nyumbani: 'tab.home', Ratiba: 'tab.schedule', Matangazo: 'tab.ann', Idara: 'tab.dept', Zaidi: 'tab.more' };

function Tabs() {
  const { colors, t, glass } = useTheme();
  const header = { headerStyle: { backgroundColor: colors.hero }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' as const } };
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...header,
        freezeOnBlur: true,
        tabBarLabel: t(tabKeys[route.name]),
        sceneStyle: { backgroundColor: glass ? 'transparent' : colors.grey },
        tabBarStyle: { backgroundColor: glass ? colors.hero : colors.white, borderTopColor: colors.border },
        tabBarActiveTintColor: colors.navy,
        tabBarActiveBackgroundColor: colors.sky,
        tabBarItemStyle: { borderRadius: 16, marginHorizontal: 6, marginVertical: 6 },
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontWeight: '600', fontSize: 11 },
        tabBarIcon: ({ color, size }) => <Ionicons name={icons[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen name="Nyumbani" component={Home} options={{ headerShown: false }} />
      <Tab.Screen name="Ratiba" component={L.Ratiba} options={{ title: t('title.schedule') }} />
      <Tab.Screen name="Matangazo" component={L.Matangazo} options={{ title: t('tab.ann') }} />
      <Tab.Screen name="Idara" component={L.Idara} options={{ title: t('title.dept') }} />
      <Tab.Screen name="Zaidi" component={More} options={{ title: t('tab.more') }} />
    </Tab.Navigator>
  );
}

const pages: [string, React.ComponentType<any>, string][] = [
  ['Kuhusu', About, 'title.about'], ['Mawasiliano', Contact, 'title.contact'], ['Matukio', L.Matukio, 'title.events'], ['Mahubiri', L.Mahubiri, 'title.sermons'],
  ['Masomo', L.Masomo, 'title.lessons'], ['Makala', L.Makala, 'title.articles'], ['Nyimbo', L.Nyimbo, 'title.hymns'], ['Kwaya', Choir, 'title.choir'],
  ['Picha', Gallery, 'title.gallery'], ['Vitabu', L.Vitabu, 'title.books'], ['Maombi', Prayers, 'title.prayers'], ['Akaunti', Account, 'title.account'],
  ['Mipangilio', AppSettings, 'title.settings'], ['Wanachama', Members, 'title.members'], ['Usimamizi', Admin, 'title.admin'],
  ['Tafuta', Search, 'title.search'], ['KuhusuApp', AboutApp, 'title.aboutApp'], ['Legal', Legal, 'ab2.privacy'], ['Msaada', Help, 'title.help'], ['Mazungumzo', Chats, 'title.chats'], ['Kumbukumbu', Logs, 'title.logs'], ['Chat', Chat, 'title.chats'], ['Sadaka', Giving, 'title.giving'], ['AkauntiSadaka', L.AkauntiSadaka, 'title.givingAccounts'], ['Viongozi', L.Viongozi, 'title.leaders'], ['Arifa', Notifications, 'title.notifications'],
];

const navRef = createNavigationContainerRef<any>();
const TAB_NAMES = ['Nyumbani', 'Ratiba', 'Matangazo', 'Idara', 'Zaidi'];

function Root() {
  const { colors, dark, glass, solidBg, t, lang } = useTheme();
  const { session } = useAuth();
  useEffect(() => { registerPush(lang); }, [session?.user?.id, lang]);
  useEffect(() => {
    const id = setTimeout(async () => {
      const u = await checkUpdate();
      if (u.status !== 'new' || !u.code || !u.url || (await skippedCode()) === u.code) return;
      Alert.alert(t('up.title'), t('up.body', { v: u.code }), [
        { text: t('up.skip'), onPress: () => skipCode(u.code as number) },
        { text: t('up.later'), style: 'cancel' },
        { text: t('up.now'), onPress: () => Linking.openURL(u.url as string) },
      ]);
    }, 4000);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    const go = (data: any) => {
      const s = data && data.screen;
      if (!s || !navRef.isReady()) return;
      if (s === 'Chat' && data.conversation_id) { navRef.navigate('Chat', { id: Number(data.conversation_id), title: data.chat_title || 'Mazungumzo' }); return; }
      if (s === 'Chat') { navRef.navigate('Mazungumzo'); return; }
      if (typeof s === 'string' && s.startsWith('Kwaya')) { const section = s === 'KwayaRatiba' ? 'Ratiba' : s === 'KwayaWanachama' ? 'Wanachama' : s === 'KwayaYetu' ? 'Muhtasari' : 'Matangazo'; navRef.navigate('Kwaya', { section }); return; }
      if (TAB_NAMES.includes(s)) navRef.navigate('Tabs', { screen: s }); else navRef.navigate(s);
    };
    const sub = ExpoNotifications.addNotificationResponseReceivedListener((r) => go(r.notification.request.content.data));
    ExpoNotifications.getLastNotificationResponseAsync().then((r) => { if (r) setTimeout(() => go(r.notification.request.content.data), 1800); }).catch(() => {});
    return () => sub.remove();
  }, []);
  const navTheme = useMemo(() => {
    const b = dark ? DarkTheme : DefaultTheme;
    return { ...b, colors: { ...b.colors, background: glass ? 'transparent' : colors.grey, card: glass ? colors.hero : colors.white, text: colors.text, border: colors.border, primary: colors.primary } };
  }, [dark, glass, colors]);
  const header = { headerStyle: { backgroundColor: colors.hero }, headerTintColor: '#fff', headerTitleStyle: { fontWeight: '700' as const } };
  return (
    <View style={{ flex: 1, backgroundColor: solidBg }}>
    <Background />
    <NavigationContainer ref={navRef} theme={navTheme}>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ ...header, freezeOnBlur: true, contentStyle: { backgroundColor: glass ? 'transparent' : colors.grey } }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        {pages.map(([n, c, k]) => <Stack.Screen key={n} name={n} component={c} options={{ title: t(k) }} />)}
      </Stack.Navigator>
    </NavigationContainer>
    </View>
  );
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: '#F9F9F9' }}>
      <ThemeProvider>
        <AuthProvider>
          <ErrorBoundary>
            <Root />
          </ErrorBoundary>
        </AuthProvider>
      </ThemeProvider>
      {!splashDone ? <Splash minMs={3200} onDone={() => setSplashDone(true)} /> : null}
    </View>
  );
}
