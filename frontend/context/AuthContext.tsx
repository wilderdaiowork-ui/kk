import * as React from 'react';
import { createContext, useState, useEffect, useContext } from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase.config';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserData {
  userId: string;
  nome: string;
  email: string;
  telefone: string;
  morada: string;
  chaveSegura: string;
  numeroConta: string;
  saldoZNT: number;
  dataExpiracao: string;
  chavePagamento: string;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, userData: any) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  // Generate unique account number
  const generateAccountNumber = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  // Generate expiration date (5 years from now)
  const generateExpirationDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 5);
    return date.toISOString().split('T')[0];
  };

  // Fetch user data from Firestore
  const fetchUserData = async (userId: string) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        setUserData(userDoc.data() as UserData);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  // Register new user
  const register = async (email: string, password: string, additionalData: any) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const userId = userCredential.user.uid;

      const newUserData: UserData = {
        userId,
        nome: additionalData.nome,
        email,
        telefone: additionalData.telefone,
        morada: additionalData.morada,
        chaveSegura: additionalData.chaveSegura,
        numeroConta: generateAccountNumber(),
        saldoZNT: 390.00, // Initial balance
        dataExpiracao: generateExpirationDate(),
        chavePagamento: '******' // Encrypted payment key
      };

      await setDoc(doc(db, 'users', userId), newUserData);
      setUserData(newUserData);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Login user
  const login = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await fetchUserData(userCredential.user.uid);
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Logout user
  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setUserData(null);
      await AsyncStorage.clear();
    } catch (error: any) {
      throw new Error(error.message);
    }
  };

  // Refresh user data
  const refreshUserData = async () => {
    if (user) {
      await fetchUserData(user.uid);
    }
  };

  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchUserData(currentUser.uid);
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, userData, loading, login, register, logout, refreshUserData }}>
      {children}
    </AuthContext.Provider>
  );
};
