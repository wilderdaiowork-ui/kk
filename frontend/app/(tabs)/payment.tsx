import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { collection, addDoc, doc, getDoc, getDocs, updateDoc, increment, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';

export default function PaymentScreen() {
  const { userData, refreshUserData } = useAuth();
  const router = useRouter();
  const [numeroConta, setNumeroConta] = useState('');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    if (!numeroConta || !valor || !descricao) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos');
      return;
    }

    const valorNum = parseFloat(valor);
    if (isNaN(valorNum) || valorNum <= 0) {
      Alert.alert('Erro', 'Valor inválido');
      return;
    }

    if (!userData || valorNum > userData.saldoZNT) {
      Alert.alert('Erro', 'Saldo insuficiente');
      return;
    }

    setLoading(true);
    try {
      // Find recipient by account number
      const usersRef = collection(db, 'users');
      const recipientQuery = await getDocs(query(usersRef, where('numeroConta', '==', numeroConta)));
      
      if (recipientQuery.empty) {
        Alert.alert('Erro', 'Conta não encontrada');
        setLoading(false);
        return;
      }

      const recipientDoc = recipientQuery.docs[0];
      const recipientData = recipientDoc.data();

      // Update sender balance
      await updateDoc(doc(db, 'users', userData.userId), {
        saldoZNT: increment(-valorNum)
      });

      // Update recipient balance
      await updateDoc(doc(db, 'users', recipientDoc.id), {
        saldoZNT: increment(valorNum)
      });

      // Create transaction record
      await addDoc(collection(db, 'transactions'), {
        fromUserId: userData.userId,
        fromUserName: userData.nome,
        toUserId: recipientDoc.id,
        toUserName: recipientData.nome,
        valor: valorNum,
        descricao,
        status: 'completed',
        dataTransacao: new Date(),
      });

      await refreshUserData();

      Alert.alert('Sucesso', 'Pagamento realizado com sucesso!', [
        { text: 'OK', onPress: () => {
          setNumeroConta('');
          setValor('');
          setDescricao('');
        }}
      ]);
    } catch (error: any) {
      Alert.alert('Erro', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!userData) return null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Fazer Pagamento</Text>
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.accountLabel}>Saldo Disponível</Text>
              <Ionicons name="wallet" size={24} color="#fff" />
            </View>
            <Text style={styles.balance}>ZNT {userData.saldoZNT.toFixed(2)}</Text>
            <Text style={styles.accountNumber}>Conta: {userData.numeroConta}</Text>
          </View>

          {/* Payment Form */}
          <View style={styles.form}>
            <Text style={styles.sectionTitle}>Preencha os dados</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Número da Conta</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="card-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Digite o número da conta"
                  placeholderTextColor="#9ca3af"
                  value={numeroConta}
                  onChangeText={setNumeroConta}
                  keyboardType="number-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Valor (ZNT)</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="cash-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Digite o valor"
                  placeholderTextColor="#9ca3af"
                  value={valor}
                  onChangeText={setValor}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Descrição</Text>
              <View style={[styles.inputContainer, styles.textAreaContainer]}>
                <Ionicons name="document-text-outline" size={20} color="#6b7280" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Descreva o pagamento"
                  placeholderTextColor="#9ca3af"
                  value={descricao}
                  onChangeText={setDescricao}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </View>

            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => {
                  setNumeroConta('');
                  setValor('');
                  setDescricao('');
                }}
              >
                <Text style={styles.cancelButtonText}>Limpar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.confirmButton, loading && styles.buttonDisabled]}
                onPress={handlePayment}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>Confirmar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* QR Code Section */}
          <View style={styles.qrSection}>
            <Text style={styles.sectionTitle}>Pagamento com QR Code</Text>
            <Text style={styles.qrDescription}>Escaneie um QR Code para pagar rapidamente</Text>
            <TouchableOpacity
              style={styles.qrButton}
              onPress={() => router.push('/(tabs)/qrcode')}
            >
              <Ionicons name="qr-code" size={24} color="#fff" />
              <Text style={styles.qrButtonText}>Escanear QR Code</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollContent: {
    padding: 24,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  balanceCard: {
    padding: 24,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    marginBottom: 24,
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
  balance: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  accountNumber: {
    fontSize: 14,
    color: '#e0e7ff',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  textAreaContainer: {
    alignItems: 'flex-start',
    paddingVertical: 12,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    color: '#1f2937',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    height: 56,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  confirmButton: {
    backgroundColor: '#6366f1',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  qrSection: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
  },
  qrDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  qrButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8b5cf6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  qrButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 12,
  },
});
