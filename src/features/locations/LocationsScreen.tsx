import React, { useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocationStore } from '../../store/locationStore';
import type { Location } from '../../types/location';
import { useLocationsQuery } from './useLocationsQuery';

export function LocationsScreen() {
  const { data: locations = [], error, isError, isLoading, isRefetching, refetch } =
    useLocationsQuery();
  const selectedLocationId = useLocationStore(state => state.selectedLocationId);
  const setSelectedLocationId = useLocationStore(state => state.setSelectedLocationId);

  const selectedLocation = useMemo(
    () => locations.find(location => location.id === selectedLocationId) ?? null,
    [locations, selectedLocationId],
  );

  useEffect(() => {
    if (locations.length === 0) {
      return;
    }

    const hasValidSelection = locations.some(location => location.id === selectedLocationId);

    if (!hasValidSelection) {
      setSelectedLocationId(locations[0].id);
    }
  }, [locations, selectedLocationId, setSelectedLocationId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#256f5c" />
        }>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>Square sandbox</Text>
          <Text style={styles.title}>Menu locations</Text>
          <Text style={styles.subtitle}>Choose the store guests are ordering from.</Text>
        </View>

        {isLoading ? (
          <StateCard
            title="Loading locations"
            body="Checking the backend proxy and Square sandbox for active locations."
            accessory={<ActivityIndicator color="#256f5c" />}
          />
        ) : null}

        {isError ? (
          <StateCard
            title="Locations unavailable"
            body={error instanceof Error ? error.message : 'The backend could not load locations.'}
            actionLabel="Try again"
            onActionPress={refetch}
          />
        ) : null}

        {!isLoading && !isError && locations.length === 0 ? (
          <StateCard
            title="No active locations"
            body="The connected Square sandbox did not return any active locations."
            actionLabel="Refresh"
            onActionPress={refetch}
          />
        ) : null}

        {locations.length > 0 ? (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Locations</Text>
            <View style={styles.locationList}>
              {locations.map(location => (
                <LocationOption
                  key={location.id}
                  location={location}
                  selected={location.id === selectedLocation?.id}
                  onPress={() => setSelectedLocationId(location.id)}
                />
              ))}
            </View>
          </View>
        ) : null}

        {selectedLocation ? (
          <View style={styles.selectedPanel}>
            <Text style={styles.selectedLabel}>Selected location</Text>
            <Text style={styles.selectedName}>{selectedLocation.name}</Text>
            <Text style={styles.selectedDetail}>{selectedLocation.address}</Text>
            <Text style={styles.selectedDetail}>{selectedLocation.timezone}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

type LocationOptionProps = {
  location: Location;
  selected: boolean;
  onPress: () => void;
};

function LocationOption({ location, selected, onPress }: LocationOptionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.locationOption,
        selected ? styles.locationOptionSelected : null,
        pressed ? styles.locationOptionPressed : null,
      ]}>
      <View style={styles.locationOptionHeader}>
        <Text style={[styles.locationName, selected ? styles.locationNameSelected : null]}>
          {location.name}
        </Text>
        <View style={[styles.statusPill, selected ? styles.statusPillSelected : null]}>
          <Text style={[styles.statusText, selected ? styles.statusTextSelected : null]}>
            Active
          </Text>
        </View>
      </View>
      <Text style={[styles.locationAddress, selected ? styles.locationAddressSelected : null]}>
        {location.address}
      </Text>
    </Pressable>
  );
}

type StateCardProps = {
  title: string;
  body: string;
  accessory?: React.ReactNode;
  actionLabel?: string;
  onActionPress?: () => void;
};

function StateCard({ title, body, accessory, actionLabel, onActionPress }: StateCardProps) {
  return (
    <View style={styles.stateCard}>
      <View style={styles.stateCopy}>
        <Text style={styles.stateTitle}>{title}</Text>
        <Text style={styles.stateBody}>{body}</Text>
      </View>
      {accessory}
      {actionLabel && onActionPress ? (
        <Pressable accessibilityRole="button" onPress={onActionPress} style={styles.actionButton}>
          <Text style={styles.actionButtonText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f6f1ea',
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  header: {
    marginBottom: 28,
  },
  eyebrow: {
    color: '#8a4f24',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  title: {
    color: '#18211f',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: 0,
  },
  subtitle: {
    color: '#4d5b56',
    fontSize: 16,
    lineHeight: 23,
    marginTop: 10,
  },
  section: {
    marginBottom: 22,
  },
  sectionLabel: {
    color: '#5c3d2b',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  locationList: {
    gap: 12,
  },
  locationOption: {
    backgroundColor: '#fffaf2',
    borderColor: '#e2d5c5',
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
  },
  locationOptionSelected: {
    backgroundColor: '#256f5c',
    borderColor: '#256f5c',
  },
  locationOptionPressed: {
    opacity: 0.78,
  },
  locationOptionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  locationName: {
    color: '#17211e',
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0,
  },
  locationNameSelected: {
    color: '#ffffff',
  },
  locationAddress: {
    color: '#596661',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  locationAddressSelected: {
    color: '#e8f4ef',
  },
  statusPill: {
    backgroundColor: '#e8f4ef',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusPillSelected: {
    backgroundColor: '#fff1d7',
  },
  statusText: {
    color: '#256f5c',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
  },
  statusTextSelected: {
    color: '#5c3d2b',
  },
  selectedPanel: {
    backgroundColor: '#18211f',
    borderRadius: 8,
    padding: 18,
  },
  selectedLabel: {
    color: '#d7a348',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  selectedName: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
    marginBottom: 8,
  },
  selectedDetail: {
    color: '#d9e0dd',
    fontSize: 14,
    lineHeight: 21,
  },
  stateCard: {
    alignItems: 'center',
    backgroundColor: '#fffaf2',
    borderColor: '#e2d5c5',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 20,
    padding: 16,
  },
  stateCopy: {
    flex: 1,
  },
  stateTitle: {
    color: '#17211e',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0,
    marginBottom: 4,
  },
  stateBody: {
    color: '#596661',
    fontSize: 14,
    lineHeight: 20,
  },
  actionButton: {
    backgroundColor: '#256f5c',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
  },
});
