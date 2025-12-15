import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { ref, set } from 'firebase/database';
import { auth, db, rtdb } from './firebase';

export default function SignupScreen({ onBack, onSuccess }) {
  const [email, setEmail] = useState('');
  const [business, setBusiness] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    if (!email || !password || !business) {
      Alert.alert('Validation', 'Email, business name and password are required.');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Validation', 'Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      console.log('Signup: creating auth user for', email);
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const uid = cred.user.uid;
      console.log('Auth created, uid=', uid);

      // Firestore
      try {
        await setDoc(doc(db, 'profiles', uid), {
          email: email.trim(),
          business: business.trim(),
          createdAt: serverTimestamp()
        });
        console.log('Firestore: profile written for', uid);
      } catch (fsErr) {
        console.error('Firestore write error:', fsErr);
        throw fsErr;
      }

      // Realtime DB
      try {
        await set(ref(rtdb, `users/${uid}`), {
          email: email.trim(),
          business: business.trim(),
          createdAt: new Date().toISOString()
        });
        console.log('RTDB: profile written for', uid);
      } catch (rtErr) {
        console.error('RTDB write error:', rtErr);
        // don't block success if RTDB fails, but report it
      }

      Alert.alert('Success', 'Account created.');
      onSuccess && onSuccess();
    } catch (err) {
      console.error('Signup failed:', err);
      Alert.alert('Signup failed', err.message || String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <TextInput placeholder="Email" style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput placeholder="Business name" style={styles.input} value={business} onChangeText={setBusiness} />
      <TextInput placeholder="Password" style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
      <TextInput placeholder="Confirm password" style={styles.input} value={confirm} onChangeText={setConfirm} secureTextEntry />
      <TouchableOpacity style={styles.btn} onPress={handleSignup} disabled={loading}>
        <Text style={styles.btnText}>{loading ? 'Creating...' : 'Create account'}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onBack} style={{ marginTop: 12 }}>
        <Text style={styles.link}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,padding:20,justifyContent:'center',backgroundColor:'#f9fafb'},
  title:{fontSize:24,fontWeight:'bold',marginBottom:20,textAlign:'center'},
  input:{backgroundColor:'#fff',padding:12,borderRadius:8,marginBottom:10},
  btn:{backgroundColor:'#4f46e5',padding:12,borderRadius:8,alignItems:'center'},
  btnText:{color:'#fff',fontWeight:'bold'},
  link:{color:'#4f46e5',textAlign:'center'}
});