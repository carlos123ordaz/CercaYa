import React, { createContext, useEffect, useState } from 'react'
import * as TaskManager from 'expo-task-manager';
import { getDistance } from 'geolib';
import { Vibration } from 'react-native';
import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const MainContext = createContext();

export const MainScreen = ({ children }) => {
  const [destination, setDestination] = useState(null);
  const [initialPosition, setInitialPosition] = useState(null);
  const [radio, setRadio] = useState(100);
  const [ruta, setRuta] = useState({});
  const [position, setPosition] = useState(null);
  const [region, setRegion] = useState({});
  const [programado, setProgramado] = useState(false);
  const [llego, setLlego] = useState(false);
  const [savedTrips, setSavedTrips] = useState([]);

  useEffect(() => {
    loadSavedTrips();
  }, []);

  const loadSavedTrips = async () => {
    try {
      const data = await AsyncStorage.getItem('savedTrips');
      if (data) {
        setSavedTrips(JSON.parse(data));
      }
    } catch (error) {
      console.error('Error cargando viajes guardados:', error);
    }
  };
  const saveTrip = async (trip) => {
    try {
      // Leer directamente de AsyncStorage en vez del estado
      const data = await AsyncStorage.getItem('savedTrips');
      const current = data ? JSON.parse(data) : [];

      const exists = current.some(
        t => t.latitude === trip.latitude && t.longitude === trip.longitude
      );
      if (exists) return;

      const newTrip = {
        ...trip,
        id: Date.now().toString(),
        savedAt: new Date().toISOString(),
      };
      const updated = [newTrip, ...current].slice(0, 20);
      setSavedTrips(updated);
      await AsyncStorage.setItem('savedTrips', JSON.stringify(updated));
    } catch (error) {
      console.error('Error guardando viaje:', error);
    }
  };


  const deleteSavedTrip = async (tripId) => {
    try {
      const updated = savedTrips.filter(t => t.id !== tripId);
      setSavedTrips(updated);
      await AsyncStorage.setItem('savedTrips', JSON.stringify(updated));
    } catch (error) {
      console.error('Error eliminando viaje:', error);
    }
  };

  TaskManager.defineTask('background-location-task', async ({ data, error }) => {
    if (error) {
      console.log(error);
      return;
    }
    if (data && destination && !llego) {
      const { locations } = data;
      const { latitude, longitude } = locations[0].coords;
      if (getDistance({ latitude, longitude }, destination) <= radio) {
        setLlego(true);
        Vibration.vibrate([0, 1000, 1000, 1000], true);
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '¡Has llegado! 🎉',
            body: 'Estás cerca de tu destino. Toca para detener.',
            data: { action: 'stopTracking' },
          },
          trigger: null,
        });
      }
      setPosition({ latitude, longitude });
    }
  });

  return (
    <MainContext.Provider value={{
      destination, setDestination,
      initialPosition, setInitialPosition,
      radio, setRadio,
      setRuta, ruta,
      position, setPosition,
      setLlego,
      region, setRegion,
      programado, setProgramado,
      savedTrips, saveTrip, deleteSavedTrip, loadSavedTrips
    }}>
      {children}
    </MainContext.Provider>
  )
}