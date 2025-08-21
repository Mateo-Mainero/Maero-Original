import { useEffect, useRef } from 'react';

interface NotificationSoundProps {
  play: boolean;
}

export const NotificationSound: React.FC<NotificationSoundProps> = ({ play }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Intentar cargar el audio, pero no fallar si no existe
    try {
      audioRef.current = new Audio('/repartidor.mp3');
      audioRef.current.volume = 0.5; // Set volume to 50%
      
      // Manejar errores de carga de audio
      audioRef.current.onerror = () => {
        console.warn('No se pudo cargar el archivo de audio /repartidor.mp3');
        audioRef.current = null;
      };
    } catch (error) {
      console.warn('Error al crear elemento de audio:', error);
      audioRef.current = null;
    }
    
    // Cleanup on unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (play && audioRef.current) {
      try {
        audioRef.current.currentTime = 0; // Rewind to the start
        audioRef.current.play().catch(error => {
          console.warn('Error playing notification sound:', error);
        });
      } catch (error) {
        console.warn('Error al reproducir sonido:', error);
      }
    }
  }, [play]);

  return null; // This component doesn't render anything
};

export default NotificationSound;
