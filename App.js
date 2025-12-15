import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, TextInput, Alert } from 'react-native';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import LoginScreen from './LoginScreen';
import SignupScreen from './SignupScreen';

const BASE_URL = 'http://10.0.2.2:3000';

export default function App() {
  const [email, setEmail] = useState('');
  const [business, setBusiness] = useState('');
  const [loading, setLoading] = useState(false);
  const [route, setRoute] = useState('auth'); // 'auth' | 'login' | 'signup' | 'landing' | 'home'
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      setUser(u);
      setRoute(u ? 'home' : 'auth');
    });
    return unsub;
  }, []);

  async function handleStartTrial() {
    if (!email || !business) { Alert.alert('Validation', 'Please enter email and business name.'); return; }
    setLoading(true);
    try {
      const res = await fetch(`${BASE_URL}/api/start-trial`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, business })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Server error');
      Alert.alert('Success', json.message);
      setEmail(''); setBusiness('');
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    try { await signOut(auth); } catch (err) { Alert.alert('Logout failed', err.message); }
  }

  if (route === 'login') {
    return <LoginScreen onBack={() => setRoute('auth')} onSuccess={() => setRoute('home')} />;
  }
  if (route === 'signup') {
    return <SignupScreen onBack={() => setRoute('auth')} onSuccess={() => setRoute('home')} />;
  }

  if (route === 'home' && user) {
    return (
      <View style={{ flex: 1, padding: 20, backgroundColor: '#f9fafb', justifyContent: 'center' }}>
        <Text style={{ fontSize: 20, fontWeight: 'bold', textAlign: 'center' }}>Welcome</Text>
        <Text style={{ marginTop: 12, textAlign: 'center' }}>{user.email}</Text>
        <TouchableOpacity style={{ marginTop: 20, backgroundColor:'#4f46e5', padding:12, borderRadius:8 }} onPress={handleLogout}>
          <Text style={{ color: '#fff', textAlign: 'center', fontWeight: 'bold' }}>Sign out</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (route === 'auth') {
    return (
      <View style={styles.authStart}>
        <Text style={styles.title}>Community Business Grow</Text>
        <Text style={styles.subtitle}>Sign in or create an account to get started.</Text>
        <TouchableOpacity style={styles.primaryBtnLarge} onPress={() => setRoute('login')}>
          <Text style={styles.primaryBtnText}>Log in</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryBtnLarge} onPress={() => setRoute('signup')}>
          <Text style={styles.secondaryBtnText}>Sign up</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ marginTop: 20 }} onPress={() => setRoute('landing')}>
          <Text style={{ color: '#4f46e5', textAlign: 'center' }}>Continue to landing (skip)</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // landing route (previous landing UI)
  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={[styles.header, { justifyContent: 'space-between' }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={styles.logoBox}><Text style={styles.logoText}>CB</Text></View>
          <Text style={styles.headerTitle}>Community Business Grow</Text>
        </View>
        <View style={{ flexDirection: 'row' }}>
          <TouchableOpacity onPress={() => setRoute('login')} style={{ marginRight: 12 }}>
            <Text style={{ color: '#4f46e5' }}>Log in</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setRoute('signup')}>
            <Text style={{ color: '#4f46e5' }}>Sign up</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.heroTitle}>Grow your local business with community-first tools</Text>
        <Text style={styles.heroDescription}>
          Community Business Grow helps small businesses attract local customers, manage bookings, collect reviews, and run promotions.
        </Text>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.primaryBtn} onPress={handleStartTrial} disabled={loading}>
            <Text style={styles.primaryBtnText}>{loading ? 'Submitting...' : 'Start Free Trial'}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn}><Text style={styles.secondaryBtnText}>See Features</Text></TouchableOpacity>
        </View>

        <Image source={{ uri: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=60' }} style={styles.heroImg} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Powerful Features</Text>
        {features.map((item, index) => (
          <View key={index} style={styles.featureCard}>
            <Text style={styles.featureEmoji}>{item.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.featureTitle}>{item.title}</Text>
              <Text style={styles.featureDesc}>{item.description}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pricing</Text>
        {pricing.map((p, index) => (
          <View key={index} style={[styles.priceCard, p.featured && styles.featuredCard]}>
            <Text style={styles.priceTitle}>{p.title}</Text>
            <Text style={styles.priceValue}>{p.price}</Text>
            {p.features.map((f, i) => (<Text key={i} style={styles.priceFeature}>• {f}</Text>))}
            <TouchableOpacity style={[styles.chooseBtn, p.featured && styles.chooseBtnFeatured]} onPress={() => {}} disabled={loading}>
              <Text style={p.featured ? styles.chooseFeaturedText : styles.chooseText}>{loading ? 'Please wait...' : 'Choose'}</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={[styles.section, styles.ctaBox]}>
        <Text style={styles.ctaTitle}>Ready to grow your business?</Text>
        <TextInput placeholder="Your email" style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput placeholder="Business name" style={styles.input} value={business} onChangeText={setBusiness} />
        <TouchableOpacity style={styles.primaryBtn} onPress={handleStartTrial} disabled={loading}>
          <Text style={styles.primaryBtnText}>{loading ? 'Submitting...' : 'Start Free Trial'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>© {new Date().getFullYear()} Community Business Grow</Text>
    </ScrollView>
  );
}

/* ---------- Data & styles (kept same) ---------- */
const features = [
  { title: 'Local promotions', description: 'Create targeted offers for nearby customers.', emoji: '🎯' },
  { title: 'Bookings', description: 'Accept bookings and schedule easily.', emoji: '📅' },
  { title: 'Customer reviews', description: 'Collect and display real reviews.', emoji: '⭐' },
  { title: 'Analytics', description: 'Track visits and sales.', emoji: '📊' },
];

const pricing = [
  { title: 'Starter', price: 'Free', features: ['1 location', 'Basic analytics', 'Email support'] },
  { title: 'Pro', price: '$29/mo', featured: true, features: ['5 locations', 'Advanced analytics', 'Priority support'] },
  { title: 'Enterprise', price: 'Custom', features: ['Custom integrations', 'Dedicated manager'] },
];

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  authStart:{flex:1,justifyContent:'center',alignItems:'center',padding:20,backgroundColor:'#fff'},
  title:{fontSize:28,fontWeight:'bold',marginBottom:8},
  subtitle:{color:'#555',marginBottom:20,textAlign:'center'},
  primaryBtnLarge:{backgroundColor:'#4f46e5',padding:14,borderRadius:10,width:'100%',alignItems:'center'},
  primaryBtnText:{color:'#fff',fontWeight:'bold'},
  secondaryBtnLarge:{borderWidth:1,borderColor:'#4f46e5',padding:14,borderRadius:10,width:'100%',alignItems:'center',marginTop:12},
  secondaryBtnText:{color:'#4f46e5',fontWeight:'bold'},
  header: { flexDirection: 'row', alignItems: 'center', padding: 16, backgroundColor: '#fff', elevation: 2 },
  logoBox: { width: 40, height: 40, borderRadius: 8, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' },
  logoText: { color: '#fff', fontWeight: 'bold' },
  headerTitle: { marginLeft: 12, fontWeight: 'bold', fontSize: 16 },
  authPanel: { padding: 12, backgroundColor: '#fff', margin: 12, borderRadius: 10, elevation: 3 },
  section: { padding: 20 },
  heroTitle: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  heroDescription: { color: '#555', marginBottom: 20 },
  heroImg: { width: '100%', height: 200, borderRadius: 12, marginTop: 10 },
  buttonRow: { flexDirection: 'row', gap: 10 },
  primaryBtn: { backgroundColor: '#4f46e5', padding: 12, borderRadius: 8, alignItems: 'center', flex: 1 },
  secondaryBtn: { borderWidth: 1, borderColor: '#ccc', padding: 12, borderRadius: 8, alignItems: 'center', flex: 1 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 15 },
  featureCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 2, gap: 12 },
  featureEmoji: { fontSize: 28 },
  featureTitle: { fontWeight: 'bold', fontSize: 16 },
  featureDesc: { color: '#666' },
  priceCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 12 },
  featuredCard: { borderColor: '#4f46e5', borderWidth: 2 },
  priceTitle: { fontWeight: 'bold', fontSize: 16 },
  priceValue: { fontSize: 22, fontWeight: 'bold', marginVertical: 8 },
  priceFeature: { color: '#555', marginBottom: 4 },
  chooseBtn: { marginTop: 10, padding: 12, borderRadius: 8, backgroundColor: '#eee', alignItems: 'center' },
  chooseBtnFeatured: { backgroundColor: '#4f46e5' },
  chooseText: { color: '#333' },
  chooseFeaturedText: { color: '#fff', fontWeight: 'bold' },
  ctaBox: { backgroundColor: '#4f46e5', borderRadius: 12, margin: 15 },
  ctaTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 },
  footer: { textAlign: 'center', color: '#777', padding: 20 },
  authContainerInline: { padding: 8, backgroundColor: '#f8fafc', borderRadius: 8 },
  authTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  btn: { backgroundColor: '#4f46e5', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});
