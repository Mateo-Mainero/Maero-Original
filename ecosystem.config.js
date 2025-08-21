module.exports = {
  apps: [
    {
      name: 'maero-backend',
      script: 'server.js',
      cwd: './server',
      instances: 1,
      autorestart: true,
      watch: false,
      env_production: {
        NODE_ENV: 'production',
        // Las variables de entorno como PORT, HOST, DB_URI y FRONTEND_URL
        // serán cargadas desde el archivo 'server/.env' por tu script 'server.js'
      },
    },
    {
      name: 'maero-frontend',
      script: 'npm',
      args: 'run preview -- --host',
      cwd: './',
      instances: 1,
      autorestart: true,
      watch: false,
      env_production: {
        NODE_ENV: 'production',
        // Vite preview por defecto corre en el puerto 4173.
        // Si necesitas un puerto específico (ej. 5173), puedes configurarlo en vite.config.ts
        // o pasarlo como argumento: `vite preview --port 5173`
      },
    },
  ],
};
