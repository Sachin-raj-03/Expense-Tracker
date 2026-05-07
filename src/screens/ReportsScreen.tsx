import React, { useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, Platform, Alert, RefreshControl } from 'react-native';
import { Text, Appbar, List, IconButton, ActivityIndicator, Divider } from 'react-native-paper';
import { getReportsDb, deleteReportDb, initDB } from '../database';
import { ReportMetadata } from '../types';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { format, parseISO } from 'date-fns';
import { useFocusEffect } from '@react-navigation/native';

export const ReportsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [reports, setReports] = useState<ReportMetadata[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReports = async () => {
    try {
      await initDB(); // Force init just in case
      const data = await getReportsDb();
      setReports(data || []);
    } catch (err) {
      console.error('Fetch reports error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchReports();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchReports();
  };

  const handleShare = async (report: ReportMetadata) => {
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(report.uri);
    } else {
      Alert.alert('Error', 'Sharing is not available');
    }
  };

  const handleDelete = async (report: ReportMetadata) => {
    Alert.alert(
      'Delete Report',
      'Remove this report permanently?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            await deleteReportDb(report.id);
            if (Platform.OS !== 'web') {
              try {
                await FileSystem.deleteAsync(report.uri, { idempotent: true });
              } catch (e) {
                console.error('File delete error', e);
              }
            }
            fetchReports();
          } 
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: '#7534FF' }}>
        <Appbar.BackAction color="#fff" onPress={() => navigation.navigate('Home')} />
        <Appbar.Content title="Saved Reports" titleStyle={{ color: '#fff' }} />
      </Appbar.Header>

      {loading ? (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#7534FF" />
          <Text style={{ marginTop: 10, color: '#8A8D9F' }}>Reading reports database...</Text>
        </View>
      ) : (
        <FlatList
          data={reports}
          keyExtractor={item => item.id.toString()}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#7534FF']} />
          }
          renderItem={({ item }) => (
            <List.Item
              title={item.title}
              titleStyle={{ fontWeight: 'bold' }}
              description={format(parseISO(item.date), 'PPP p')}
              left={props => <List.Icon {...props} icon="file-pdf-box" color="#FF5722" />}
              right={props => (
                <View style={styles.actions}>
                  <IconButton icon="share-variant" onPress={() => handleShare(item)} />
                  <IconButton icon="delete-outline" iconColor="#FF5722" onPress={() => handleDelete(item)} />
                </View>
              )}
              style={styles.listItem}
            />
          )}
          ItemSeparatorComponent={() => <Divider />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text variant="titleMedium" style={styles.emptyText}>No saved reports yet.</Text>
              <Text variant="bodySmall" style={{ color: '#8A8D9F', marginTop: 8 }}>Try generating a PDF from the Export screen.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FB' },
  listItem: { backgroundColor: '#fff', paddingVertical: 10 },
  actions: { flexDirection: 'row', alignItems: 'center' },
  empty: { marginTop: 120, alignItems: 'center', paddingHorizontal: 40 },
  emptyText: { color: '#1E202C', fontWeight: 'bold' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});
