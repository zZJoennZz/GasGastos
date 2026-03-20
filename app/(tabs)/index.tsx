// App.tsx
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  Switch,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  useColorScheme,
  View,
  ViewStyle
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

// ------------------- Currency Selector Data -------------------
const currencies = [
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

// ------------------- Helper Functions -------------------
const formatCurrency = (amount: number, currencySymbol: string) => {
  if (isNaN(amount)) return `${currencySymbol}0.00`;
  return `${currencySymbol}${amount.toFixed(2)}`;
};

// Save app state to AsyncStorage
const saveToStorage = async (key: string, value: any) => {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Failed to save data', e);
  }
};

// Load app state from AsyncStorage
const loadFromStorage = async (key: string) => {
  try {
    const jsonValue = await AsyncStorage.getItem(key);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (e) {
    console.warn('Failed to load data', e);
    return null;
  }
};

// ------------------- Styles with proper types -------------------
const styles = {
  container: {
    flex: 1,
  } as ViewStyle,
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  } as ViewStyle,
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 24,
  } as ViewStyle,
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  } as TextStyle,
  themeToggle: {
    padding: 8,
    borderRadius: 20,
  } as ViewStyle,
  currencyRow: {
    marginBottom: 24,
  } as ViewStyle,
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  } as TextStyle,
  currencyButtons: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
  } as ViewStyle,
  currencyButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  } as ViewStyle,
  currencyButtonActive: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF10',
  } as ViewStyle,
  currencyButtonText: {
    fontSize: 14,
    fontWeight: '500',
  } as TextStyle,
  inputGroup: {
    marginBottom: 20,
  } as ViewStyle,
  input: {
    height: 56,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 18,
    fontWeight: '400',
  } as TextStyle,
  row: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 0,
  } as ViewStyle,
  toggleRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 20,
  } as ViewStyle,
  unevenContainer: {
    marginBottom: 20,
  } as ViewStyle,
  unevenHeader: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 4,
  } as ViewStyle,
  equalButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  } as ViewStyle,
  equalButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  hintText: {
    fontSize: 12,
    color: '#8e8e93',
    marginBottom: 12,
  } as TextStyle,
  unevenRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
    marginBottom: 12,
  } as ViewStyle,
  personText: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  } as TextStyle,
  percentageInputContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  } as ViewStyle,
  inputSmall: {
    width: 80,
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    textAlign: 'right',
  } as TextStyle,
  percentSymbol: {
    fontSize: 16,
    marginLeft: 8,
    width: 20,
  } as TextStyle,
  resetButton: {
    backgroundColor: '#ff3b30',
    paddingVertical: 12,
    borderRadius: 30,
    alignItems: 'center' as const,
    marginVertical: 12,
  } as ViewStyle,
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  } as TextStyle,
  errorContainer: {
    backgroundColor: '#ff3b3010',
    padding: 12,
    borderRadius: 12,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: '#ff3b30',
  } as ViewStyle,
  errorText: {
    color: '#ff3b30',
    textAlign: 'center' as const,
  } as TextStyle,
  resultCard: {
    marginTop: 16,
    padding: 24,
    borderRadius: 24,
    alignItems: 'center' as const,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  } as ViewStyle,
  resultLabel: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
  } as TextStyle,
  resultAmount: {
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1,
  } as TextStyle,
  breakdown: {
    marginTop: 16,
    alignItems: 'center' as const,
  } as ViewStyle,
  breakdownText: {
    fontSize: 14,
    fontWeight: '400',
    marginTop: 4,
  } as TextStyle,
  unevenResultRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    width: '100%',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ccc',
  } as ViewStyle,
  unevenResultText: {
    fontSize: 16,
  } as TextStyle,
  unevenResultAmount: {
    fontSize: 16,
    fontWeight: '600',
  } as TextStyle,
  totalRow: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    width: '100%',
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#ccc',
  } as ViewStyle,
  totalText: {
    fontSize: 18,
    fontWeight: '700',
  } as TextStyle,
  totalAmount: {
    fontSize: 18,
    fontWeight: '700',
  } as TextStyle,
};

// ------------------- Main App Component -------------------
export default function App() {
  // Theme detection
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === 'dark');

  // State for inputs
  const [totalCost, setTotalCost] = useState('');
  const [numPeople, setNumPeople] = useState('');
  const [distance, setDistance] = useState('');
  const [pricePerLiter, setPricePerLiter] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState(currencies[0]);
  const [unevenMode, setUnevenMode] = useState(false);
  const [unevenPercentages, setUnevenPercentages] = useState<string[]>([]);

  // Results
  const [costPerPerson, setCostPerPerson] = useState(0);
  const [individualCosts, setIndividualCosts] = useState<number[]>([]);
  const [fuelEfficiency, setFuelEfficiency] = useState<number | null>(null);
  const [totalLiters, setTotalLiters] = useState<number | null>(null);
  const [error, setError] = useState('');

  // Animation for result card
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  // Load saved data on mount
  useEffect(() => {
    const loadData = async () => {
      const savedState = await loadFromStorage('fuelSplitterState');
      if (savedState) {
        setTotalCost(savedState.totalCost?.toString() || '');
        setNumPeople(savedState.numPeople?.toString() || '');
        setDistance(savedState.distance?.toString() || '');
        setPricePerLiter(savedState.pricePerLiter?.toString() || '');
        if (savedState.currencyCode) {
          const found = currencies.find(c => c.code === savedState.currencyCode);
          if (found) setSelectedCurrency(found);
        }
        setUnevenMode(savedState.unevenMode || false);
        if (savedState.unevenPercentages) setUnevenPercentages(savedState.unevenPercentages);
      }
    };
    loadData();
  }, []);

  // Save state whenever inputs change
  useEffect(() => {
    const saveTimeout = setTimeout(() => {
      const stateToSave = {
        totalCost: totalCost || '',
        numPeople: numPeople || '',
        distance: distance || '',
        pricePerLiter: pricePerLiter || '',
        currencyCode: selectedCurrency.code,
        unevenMode: unevenMode || false,
        unevenPercentages: unevenPercentages || [],
      };
      
      saveToStorage('fuelSplitterState', stateToSave);
    }, 500);
    return () => clearTimeout(saveTimeout);
  }, [totalCost, numPeople, distance, pricePerLiter, selectedCurrency, unevenMode, unevenPercentages]);

  // Sync unevenPercentages length with numPeople and auto-distribute equal percentages
  useEffect(() => {
    const peopleCount = parseInt(numPeople) || 0;
    if (unevenMode && peopleCount > 0) {
      if (unevenPercentages.length !== peopleCount) {
        const newPercentages = [...unevenPercentages];
        if (newPercentages.length < peopleCount) {
          const equalPercent = (100 / peopleCount).toFixed(1);
          for (let i = newPercentages.length; i < peopleCount; i++) {
            newPercentages.push(equalPercent);
          }
        } else {
          newPercentages.length = peopleCount;
        }
        setUnevenPercentages(newPercentages);
      }
    } else {
      setUnevenPercentages([]);
    }
  }, [numPeople, unevenMode]);

  // Core calculation logic
  const calculate = () => {
    setError('');
    const cost = parseFloat(totalCost);
    const people = parseInt(numPeople);

    // Basic validation
    if (isNaN(cost) || cost <= 0) {
      setError('Please enter a valid total cost > 0');
      setCostPerPerson(0);
      setIndividualCosts([]);
      setFuelEfficiency(null);
      setTotalLiters(null);
      return;
    }
    if (isNaN(people) || people < 1) {
      setError('Please enter number of people (at least 1)');
      setCostPerPerson(0);
      setIndividualCosts([]);
      setFuelEfficiency(null);
      setTotalLiters(null);
      return;
    }

    let perPerson = 0;
    let liters = null;
    let efficiency = null;
    let individualCostsArray: number[] = [];

    // If distance and pricePerLiter provided, calculate total liters and efficiency
    const dist = parseFloat(distance);
    const price = parseFloat(pricePerLiter);
    if (!isNaN(dist) && dist > 0 && !isNaN(price) && price > 0) {
      liters = cost / price;
      efficiency = dist / liters;
      setTotalLiters(liters);
      setFuelEfficiency(efficiency);
    } else {
      setTotalLiters(null);
      setFuelEfficiency(null);
    }

    if (unevenMode && people > 0) {
      let totalPercentage = 0;
      const percentagesValid = unevenPercentages.every(percentage => {
        const val = parseFloat(percentage);
        if (isNaN(val) || val < 0) return false;
        totalPercentage += val;
        return true;
      });
      
      if (!percentagesValid) {
        setError('Please enter valid percentages (numbers only) for all people.');
        setCostPerPerson(0);
        setIndividualCosts([]);
        return;
      }
      
      if (Math.abs(totalPercentage - 100) > 0.1) {
        setError(`Total percentage (${totalPercentage.toFixed(1)}%) must equal 100%. Current total: ${totalPercentage.toFixed(1)}%`);
        setCostPerPerson(0);
        setIndividualCosts([]);
        return;
      }
      
      individualCostsArray = unevenPercentages.map(percentage => {
        const percent = parseFloat(percentage);
        return (cost * percent) / 100;
      });
      
      setIndividualCosts(individualCostsArray);
      setCostPerPerson(0);
    } else {
      perPerson = cost / people;
      setCostPerPerson(perPerson);
      setIndividualCosts([]);
    }

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Trigger calculation on any input change
  useEffect(() => {
    calculate();
  }, [totalCost, numPeople, distance, pricePerLiter, unevenMode, unevenPercentages]);

  // Reset all fields
  const resetForm = () => {
    setTotalCost('');
    setNumPeople('');
    setDistance('');
    setPricePerLiter('');
    setUnevenMode(false);
    setUnevenPercentages([]);
    setError('');
    setCostPerPerson(0);
    setIndividualCosts([]);
    setFuelEfficiency(null);
    setTotalLiters(null);
    Keyboard.dismiss();
  };

  // Auto-distribute equal percentages
  const distributeEqually = () => {
    const peopleCount = parseInt(numPeople) || 0;
    if (peopleCount > 0) {
      const equalPercent = (100 / peopleCount).toFixed(1);
      const newPercentages = Array(peopleCount).fill(equalPercent);
      setUnevenPercentages(newPercentages);
    }
  };

  // Dynamic styles based on theme
  const backgroundColor = isDarkMode ? '#000' : '#fff';
  const textColor = isDarkMode ? '#fff' : '#000';
  const inputBg = isDarkMode ? '#1c1c1e' : '#f2f2f6';
  const borderColor = isDarkMode ? '#38383a' : '#e5e5ea';
  const cardBg = isDarkMode ? '#1c1c1e' : '#f8f9fa';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          {/* Header with dark mode toggle */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: textColor }]}>GasGastos</Text>
            <TouchableOpacity onPress={() => setIsDarkMode(!isDarkMode)} style={styles.themeToggle}>
              <Text style={{ fontSize: 20 }}>{isDarkMode ? '☀️' : '🌙'}</Text>
            </TouchableOpacity>
          </View>

          {/* Currency selector */}
          <View style={styles.currencyRow}>
            <Text style={[styles.label, { color: textColor }]}>Currency</Text>
            <View style={styles.currencyButtons}>
              {currencies.map((curr) => (
                <TouchableOpacity
                  key={curr.code}
                  style={[
                    styles.currencyButton,
                    selectedCurrency.code === curr.code && styles.currencyButtonActive,
                    { borderColor: selectedCurrency.code === curr.code ? '#007AFF' : borderColor }
                  ]}
                  onPress={() => setSelectedCurrency(curr)}
                >
                  <Text style={[styles.currencyButtonText, { color: selectedCurrency.code === curr.code ? '#007AFF' : textColor }]}>
                    {curr.symbol} {curr.code}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Input Fields */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Total Fuel Cost *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: inputBg, color: textColor, borderColor }]}
              keyboardType="numeric"
              placeholder="0.00"
              placeholderTextColor={isDarkMode ? '#8e8e93' : '#c6c6c8'}
              value={totalCost}
              onChangeText={setTotalCost}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Number of People *</Text>
            <TextInput
              style={[styles.input, { backgroundColor: inputBg, color: textColor, borderColor }]}
              keyboardType="numeric"
              placeholder="1"
              placeholderTextColor={isDarkMode ? '#8e8e93' : '#c6c6c8'}
              value={numPeople}
              onChangeText={setNumPeople}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
              <Text style={[styles.label, { color: textColor }]}>Distance (km)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: inputBg, color: textColor, borderColor }]}
                keyboardType="numeric"
                placeholder="Optional"
                placeholderTextColor={isDarkMode ? '#8e8e93' : '#c6c6c8'}
                value={distance}
                onChangeText={setDistance}
              />
            </View>
            <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
              <Text style={[styles.label, { color: textColor }]}>Price per Liter</Text>
              <TextInput
                style={[styles.input, { backgroundColor: inputBg, color: textColor, borderColor }]}
                keyboardType="numeric"
                placeholder="Optional"
                placeholderTextColor={isDarkMode ? '#8e8e93' : '#c6c6c8'}
                value={pricePerLiter}
                onChangeText={setPricePerLiter}
              />
            </View>
          </View>

          {/* Uneven Split Toggle */}
          <View style={styles.toggleRow}>
            <Text style={[styles.label, { color: textColor }]}>Split unevenly (by percentage)</Text>
            <Switch
              value={unevenMode}
              onValueChange={setUnevenMode}
              trackColor={{ false: '#767577', true: '#34c759' }}
              thumbColor={isDarkMode ? '#fff' : '#f4f3f4'}
            />
          </View>

          {/* Uneven Percentages Inputs */}
          {unevenMode && parseInt(numPeople) > 0 && (
            <View style={styles.unevenContainer}>
              <View style={styles.unevenHeader}>
                <Text style={[styles.label, { color: textColor, marginBottom: 8 }]}>Percentage split per person</Text>
                <TouchableOpacity onPress={distributeEqually} style={styles.equalButton}>
                  <Text style={styles.equalButtonText}>Distribute Equally</Text>
                </TouchableOpacity>
              </View>
              <Text style={[styles.hintText, { color: textColor }]}>Total must equal 100%</Text>
              {unevenPercentages.map((percentage, idx) => (
                <View key={idx} style={styles.unevenRow}>
                  <Text style={[styles.personText, { color: textColor }]}>Person {idx + 1}</Text>
                  <View style={styles.percentageInputContainer}>
                    <TextInput
                      style={[styles.inputSmall, { backgroundColor: inputBg, color: textColor, borderColor }]}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor={isDarkMode ? '#8e8e93' : '#c6c6c8'}
                      value={percentage}
                      onChangeText={(text) => {
                        const newPercentages = [...unevenPercentages];
                        newPercentages[idx] = text;
                        setUnevenPercentages(newPercentages);
                      }}
                    />
                    <Text style={[styles.percentSymbol, { color: textColor }]}>%</Text>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Reset Button */}
          <TouchableOpacity style={styles.resetButton} onPress={resetForm}>
            <Text style={styles.resetButtonText}>Reset All</Text>
          </TouchableOpacity>

          {/* Error Message */}
          {error !== '' && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Result Display with Animation */}
          <Animated.View style={[styles.resultCard, { backgroundColor: cardBg, opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            {!unevenMode && (
              <>
                <Text style={[styles.resultLabel, { color: textColor }]}>Cost per person</Text>
                <Text style={[styles.resultAmount, { color: textColor }]}>
                  {formatCurrency(costPerPerson, selectedCurrency.symbol)}
                </Text>
              </>
            )}
            {unevenMode && individualCosts.length > 0 && (
              <>
                <Text style={[styles.resultLabel, { color: textColor }]}>Individual Costs</Text>
                {individualCosts.map((cost, idx) => (
                  <View key={idx} style={styles.unevenResultRow}>
                    <Text style={[styles.unevenResultText, { color: textColor }]}>
                      Person {idx + 1} ({unevenPercentages[idx]}%)
                    </Text>
                    <Text style={[styles.unevenResultAmount, { color: textColor }]}>
                      {formatCurrency(cost, selectedCurrency.symbol)}
                    </Text>
                  </View>
                ))}
                <View style={styles.totalRow}>
                  <Text style={[styles.totalText, { color: textColor }]}>Total</Text>
                  <Text style={[styles.totalAmount, { color: textColor }]}>
                    {formatCurrency(parseFloat(totalCost) || 0, selectedCurrency.symbol)}
                  </Text>
                </View>
              </>
            )}

            {/* Optional breakdown if distance provided */}
            {fuelEfficiency !== null && totalLiters !== null && (
              <View style={styles.breakdown}>
                <Text style={[styles.breakdownText, { color: textColor }]}>
                  Fuel used: {totalLiters.toFixed(2)} L
                </Text>
                <Text style={[styles.breakdownText, { color: textColor }]}>
                  Efficiency: {fuelEfficiency.toFixed(2)} km/L
                </Text>
              </View>
            )}
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}