import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react'; // Aseg�rate de importar tu plugin de React

export default defineConfig(({ mode }) => {
    // Carga las variables de entorno de .env y .env.local, etc.
    // El tercer argumento '' permite cargar todas las variables, no solo las que tienen prefijo VITE_.
    const env = loadEnv(mode, process.cwd(), '');

    return {
      // Aseg�rate de incluir el plugin de React
      plugins: [react()],
      server: {
        // Usa la variable de entorno para el host del servidor de desarrollo de Vite
        host: env.VITE_SERVER_HOST || '0.0.0.0', // Cambiado a 0.0.0.0 por defecto
        port: 5173, // El puerto por defecto de Vite, si lo necesitas
        strictPort: true, // Asegura que use el puerto 5173
        // open: true, // Opcional: abre el navegador automticamente al iniciar
      },
      define: {
        // Expone las variables de entorno a tu c�digo frontend
        // Las variables que necesitas en tu c�digo de cliente (e.g., para hacer fetch)
        // deben estar disponibles v�a `import.meta.env` en Vite.
        // Solo mantener VITE_GEMINI_API_KEY si la necesitas
        'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(env.VITE_GEMINI_API_KEY),
        'process.env.VITE_GEMINI_API_KEY': JSON.stringify(env.VITE_GEMINI_API_KEY),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});