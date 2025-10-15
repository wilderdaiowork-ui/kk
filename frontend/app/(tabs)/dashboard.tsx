import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';

interface Transaction {
  id: string;
  toUserName: string;
  valor: number;
  descricao: string;
  dataTransacao: any;
}

export default function DashboardScreen() {
  const { userData, refreshUserData } = useAuth();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Bom Dia');
    else if (hour < 18) setGreeting('Boa Tarde');
    else setGreeting('Boa Noite');

    loadRecentTransactions();
  }, [userData]);

  const loadRecentTransactions = async () => {
    if (!userData) return;

    try {
      const q = query(
        collection(db, 'transactions'),
        where('fromUserId', '==', userData.userId),
        orderBy('dataTransacao', 'desc'),
        limit(5)
      );

      const querySnapshot = await getDocs(q);
      const transactions: Transaction[] = [];
      querySnapshot.forEach((doc) => {
        transactions.push({ id: doc.id, ...doc.data() } as Transaction);
      });

      setRecentTransactions(transactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshUserData();
    await loadRecentTransactions();
    setRefreshing(false);
  };

  const services = [
    { name: 'Taxista', icon: 'car', color: '#ef4444' },
    { name: 'Motoqueiro', icon: 'bicycle', color: '#f59e0b' },
    { name: 'Alimentos', icon: 'fast-food', color: '#10b981' },
    { name: 'Profissão', icon: 'briefcase', color: '#3b82f6' },
    { name: 'Saúde', icon: 'medkit', color: '#8b5cf6' },
    { name: 'Super Mercado', icon: 'cart', color: '#ec4899' },
    { name: 'Companhias Aéreas', icon: 'airplane', color: '#06b6d4' },
    { name: 'Mais Serviços', icon: 'ellipsis-horizontal', color: '#6366f1' },
  ];

  if (!userData) {
    return null;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bem-vindo,</Text>
            <Text style={styles.userName}>{userData.nome}</Text>
            <Text style={styles.timeGreeting}>{greeting}</Text>
          </View>
          <TouchableOpacity style={styles.notificationButton}>
            <Ionicons name="notifications-outline" size={24} color="#1f2937" />
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.accountLabel}>Conta Zunta</Text>
            <Ionicons name="wallet" size={24} color="#fff" />
          </View>
          <Text style={styles.accountNumber}>N° {userData.numeroConta}</Text>
          <Text style={styles.balance}>ZNT {userData.saldoZNT.toFixed(2)}</Text>
          <View style={styles.cardFooter}>
            <Text style={styles.expiryLabel}>Expira em</Text>
            <Text style={styles.expiryDate}>{new Date(userData.dataExpiracao).toLocaleDateString('pt-PT')}</Text>
          </View>
        </View>

        {/* Services Grid */}
        <View style={styles.servicesSection}>
          <Text style={styles.sectionTitle}>Produtos e Serviços</Text>
          <View style={styles.servicesGrid}>
            {services.map((service, index) => (
              <TouchableOpacity key={index} style={styles.serviceItem}>
                <View style={[styles.serviceIcon, { backgroundColor: service.color + '20' }]}>
                  <Ionicons name={service.icon as any} size={28} color={service.color} />
                </View>
                <Text style={styles.serviceName}>{service.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Transactions */}
        <View style={styles.transactionsSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transações recentes</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
              <Text style={styles.seeAll}>Ver todas</Text>
            </TouchableOpacity>
          </View>

          {recentTransactions.length > 0 ? (
            recentTransactions.map((transaction) => (
              <View key={transaction.id} style={styles.transactionItem}>
                <View style={styles.transactionIcon}>
                  <Ionicons name="arrow-up" size={20} color="#ef4444" />
                </View>
                <View style={styles.transactionDetails}>
                  <Text style={styles.transactionName}>{transaction.toUserName}</Text>
                  <Text style={styles.transactionDescription}>{transaction.descricao}</Text>
                </View>
                <View style={styles.transactionAmount}>
                  <Text style={styles.amountText}>-{transaction.valor.toFixed(2)} ZNT</Text>
                  <Text style={styles.transactionDate}>
                    {transaction.dataTransacao?.toDate().toLocaleDateString('pt-PT')}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="file-tray-outline" size={48} color="#9ca3af" />
              <Text style={styles.emptyStateText}>Nenhuma transação recente</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  greeting: {
    fontSize: 14,
    color: '#6b7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginTop: 4,
  },
  timeGreeting: {
    fontSize: 16,
    color: '#6366f1',
    marginTop: 4,
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceCard: {
    margin: 24,
    padding: 24,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  accountLabel: {
    fontSize: 14,
    color: '#c7d2fe',
    fontWeight: '600',
  },
  accountNumber: {
    fontSize: 16,
    color: '#e0e7ff',
    marginBottom: 8,
  },
  balance: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  expiryLabel: {
    fontSize: 12,
    color: '#c7d2fe',
  },
  expiryDate: {
    fontSize: 12,
    color: '#e0e7ff',
    fontWeight: '600',
  },
  servicesSection: {
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  servicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceItem: {
    width: '23%',
    alignItems: 'center',
    marginBottom: 20,
  },
  serviceIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 11,
    color: '#4b5563',
    textAlign: 'center',
    fontWeight: '500',
  },
  transactionsSection: {
    padding: 24,
    paddingTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAll: {
    fontSize: 14,
    color: '#6366f1',
    fontWeight: '600',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#fee2e2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  transactionDescription: {
    fontSize: 14,
    color: '#6b7280',
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ef4444',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 12,
  },
});
