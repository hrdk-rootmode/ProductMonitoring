// ============================================
// DEALHUNT APP - BOTTOM TAB NAVIGATOR
// Part 3: Added Watchlist Badge
// ============================================

import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Platform, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';

// Stacks
import HomeStack from './HomeStack';
import SearchStack from './SearchStack';
import WatchlistStack from './WatchlistStack';

// Screens
import StreakScreen from '../screens/StreakScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Redux - Watchlist count
import { selectWatchlistCount } from '../store/watchlistSlice';
import { selectCurrentStreak } from '../store/streakSlice';
import { selectThemePalette } from '../store/themeSlice';

// Constants
import { COLORS } from '../utils/constants';

const Tab = createBottomTabNavigator();

const WEB_NAV_ITEMS = [
  { key: 'HomeTab', label: 'Home', icon: 'home' },
  { key: 'SearchTab', label: 'Search', icon: 'search' },
  { key: 'WatchlistTab', label: 'Watchlist', icon: 'heart' },
  { key: 'ProfileTab', label: 'Profile', icon: 'person' },
];

// --------------------------------------------
// BADGE COMPONENT
// --------------------------------------------

const TabBadge = ({ count }) => {
  if (!count || count <= 0) return null;
  
  const displayCount = count > 99 ? '99+' : count;
  
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{displayCount}</Text>
    </View>
  );
};

// --------------------------------------------
// TAB ICON WITH BADGE
// --------------------------------------------

const TabIconWithBadge = ({ iconName, color, size, badgeCount }) => {
  return (
    <View style={styles.iconContainer}>
      <Ionicons name={iconName} size={size} color={color} />
      <TabBadge count={badgeCount} />
    </View>
  );
};

// --------------------------------------------
// MAIN TABS NAVIGATOR
// --------------------------------------------

const MainTabs = () => {
  // Get watchlist count from Redux
  const watchlistCount = useSelector(selectWatchlistCount);
  const currentStreak = useSelector(selectCurrentStreak);
  const themePalette = useSelector(selectThemePalette);
  const shouldShowStreakTab = currentStreak >= 5;
  const [activeWebTab, setActiveWebTab] = useState('HomeTab');

  const webTabItems = useMemo(() => {
    if (shouldShowStreakTab) {
      return [
        ...WEB_NAV_ITEMS.slice(0, 3),
        { key: 'StreakTab', label: 'Streak', icon: 'flame' },
        WEB_NAV_ITEMS[3],
      ];
    }

    return WEB_NAV_ITEMS;
  }, [shouldShowStreakTab]);

  if (Platform.OS === 'web') {
    const ActiveScreen = (() => {
      switch (activeWebTab) {
        case 'SearchTab':
          return SearchStack;
        case 'WatchlistTab':
          return WatchlistStack;
        case 'StreakTab':
          return StreakScreen;
        case 'ProfileTab':
          return ProfileScreen;
        case 'HomeTab':
        default:
          return HomeStack;
      }
    })();

    return (
      <View style={[styles.webShell, { backgroundColor: themePalette.background || COLORS.background }]}>
        <View style={[styles.webSidebar, { backgroundColor: themePalette.surface || COLORS.white, borderColor: themePalette.border || COLORS.gray200 }]}>
          <View style={styles.webBrandBlock}>
            <Text style={[styles.webEyebrow, { color: themePalette.textSecondary || COLORS.gray600 }]}>DealHunt</Text>
            <Text style={[styles.webTitle, { color: themePalette.primary || COLORS.primary }]}>Live deals, watchlists, and price history</Text>
            <Text style={[styles.webSubtitle, { color: themePalette.textSecondary || COLORS.gray600 }]}>Search across platforms, track price drops, and save better buying decisions.</Text>
          </View>

          <View style={styles.webNavList}>
            {webTabItems.map((item) => {
              const isActive = activeWebTab === item.key;
              const badgeCount = item.key === 'WatchlistTab' ? watchlistCount : 0;

              return (
                <TouchableOpacity
                  key={item.key}
                  onPress={() => setActiveWebTab(item.key)}
                  style={[
                    styles.webNavItem,
                    {
                      backgroundColor: isActive ? (themePalette.glow || COLORS.gray100) : 'transparent',
                      borderColor: isActive ? (themePalette.accent || COLORS.primary) : 'transparent',
                    },
                  ]}
                  activeOpacity={0.85}
                >
                  <View style={styles.webNavIconWrap}>
                    <Ionicons
                      name={isActive ? item.icon : `${item.icon}-outline`}
                      size={20}
                      color={isActive ? (themePalette.primary || COLORS.primary) : (themePalette.textSecondary || COLORS.gray600)}
                    />
                    {badgeCount > 0 ? (
                      <View style={styles.webBadge}>
                        <Text style={styles.webBadgeText}>{badgeCount > 99 ? '99+' : String(badgeCount)}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[styles.webNavLabel, { color: isActive ? (themePalette.primary || COLORS.primary) : (themePalette.textSecondary || COLORS.gray600) }]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.webPlanCard, { backgroundColor: themePalette.glow || COLORS.gray100, borderColor: themePalette.border || COLORS.gray200 }]}>
            <Text style={[styles.webPlanLabel, { color: themePalette.textSecondary || COLORS.gray600 }]}>Current streak</Text>
            <Text style={[styles.webPlanValue, { color: themePalette.primary || COLORS.primary }]}>{currentStreak} days</Text>
            <Text style={[styles.webPlanHint, { color: themePalette.textSecondary || COLORS.gray600 }]}>Use the streak tab to keep rewards active.</Text>
          </View>
        </View>

        <View style={styles.webContentWrap}>
          <View style={[styles.webTopBar, { backgroundColor: themePalette.surface || COLORS.white, borderColor: themePalette.border || COLORS.gray200 }]}>
            <View>
              <Text style={[styles.webTopBarKicker, { color: themePalette.textSecondary || COLORS.gray600 }]}>Browser experience</Text>
              <Text style={[styles.webTopBarTitle, { color: themePalette.text || COLORS.text }]}>Ready for desktop, laptop, and tablet users</Text>
            </View>
            <View style={[styles.webLivePill, { backgroundColor: themePalette.glow || COLORS.gray100 }]}>
              <Text style={[styles.webLivePillText, { color: themePalette.primary || COLORS.primary }]}>Live platform search</Text>
            </View>
          </View>

          <View style={styles.webScreenPane}>
            <ActiveScreen />
          </View>
        </View>
      </View>
    );
  }
  
  return (
    <View style={styles.root}>
      <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'HomeTab':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'SearchTab':
              iconName = focused ? 'search' : 'search-outline';
              break;
            case 'WatchlistTab':
              iconName = focused ? 'heart' : 'heart-outline';
              // ✅ Return icon with badge for watchlist
              return (
                <TabIconWithBadge
                  iconName={iconName}
                  color={color}
                  size={size}
                  badgeCount={watchlistCount}
                />
              );
            case 'StreakTab':
              iconName = focused ? 'flame' : 'flame-outline';
              break;
            case 'ProfileTab':
              iconName = focused ? 'person' : 'person-outline';
              break;
            default:
              iconName = 'ellipse-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: themePalette.tabActive,
        tabBarInactiveTintColor: themePalette.tabInactive,
        tabBarLabelStyle: {
          fontSize: 12,
          marginBottom: 4,
        },
        tabBarStyle: {
          height: 75,
          paddingTop: 8,
          paddingBottom: 8,
          borderTopWidth: 1,
          borderTopColor: themePalette.border || COLORS.gray200,
          backgroundColor: themePalette.surface || COLORS.white,
        },
      })}
      >
        <Tab.Screen 
          name="HomeTab" 
          component={HomeStack}
          options={{ tabBarLabel: 'Home' }}
        />
        <Tab.Screen 
          name="SearchTab" 
          component={SearchStack}
          options={{ tabBarLabel: 'Search' }}
        />
        <Tab.Screen 
          name="WatchlistTab" 
          component={WatchlistStack}
          options={{ tabBarLabel: 'Watchlist' }}
        />
        {shouldShowStreakTab && (
          <Tab.Screen
            name="StreakTab"
            component={StreakScreen}
            options={{ tabBarLabel: 'Streak' }}
          />
        )}
        <Tab.Screen
          name="ProfileTab" 
          component={ProfileScreen}
          options={{ tabBarLabel: 'Profile' }}
        />
      </Tab.Navigator>
    </View>
  );
};

// --------------------------------------------
// STYLES
// --------------------------------------------

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  webShell: {
    flex: 1,
    flexDirection: 'row',
    minHeight: '100vh',
  },
  webSidebar: {
    width: 320,
    maxWidth: '35%',
    flexShrink: 0,
    borderRightWidth: 1,
    paddingVertical: 28,
    paddingHorizontal: 20,
    justifyContent: 'flex-start',
    // keep sidebar fixed within viewport and allow internal scrolling
    position: Platform.OS === 'web' ? 'sticky' : 'relative',
    top: Platform.OS === 'web' ? 0 : undefined,
    height: Platform.OS === 'web' ? '100vh' : undefined,
    overflow: Platform.OS === 'web' ? 'auto' : undefined,
  },
  webBrandBlock: {
    gap: 10,
  },
  webEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  webTitle: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 36,
  },
  webSubtitle: {
    fontSize: 14,
    lineHeight: 22,
  },
  webNavList: {
    gap: 12,
    marginTop: 24,
  },
  webNavItem: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    // make sure items show pointer on web
    cursor: Platform.OS === 'web' ? 'pointer' : 'auto',
  },
  webNavIconWrap: {
    position: 'relative',
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  webBadge: {
    position: 'absolute',
    top: -8,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  webBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  webNavLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  webPlanCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    marginTop: 24,
    // push to bottom without stretching other sidebar elements
    marginTop: 'auto',
  },
  webPlanLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  webPlanValue: {
    fontSize: 26,
    fontWeight: '800',
    marginTop: 6,
  },
  webPlanHint: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  webContentWrap: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    padding: 24,
    gap: 18,
    zIndex: 0,
    // keep the top bar fixed; let the content pane scroll
    overflow: Platform.OS === 'web' ? 'hidden' : undefined,
    height: Platform.OS === 'web' ? '100vh' : undefined,
  },
  webTopBar: {
    borderWidth: 1,
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  webTopBarKicker: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  webTopBarTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 4,
  },
  webLivePill: {
    borderRadius: 999,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  webLivePillText: {
    fontSize: 13,
    fontWeight: '700',
  },
  webScreenPane: {
    flex: 1,
    borderRadius: 24,
    minHeight: 0,
    overflow: Platform.OS === 'web' ? 'auto' : 'hidden',
  },
  webScreenPaneContent: {
    paddingBottom: 36,
  },
  iconContainer: {
    position: 'relative',
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.error,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: COLORS.white,
  },
  
  badgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default MainTabs;