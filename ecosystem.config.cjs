module.exports = {
    apps: [
      {
        name: 'maero-backend',
        script: './server/server.js',
        cwd: __dirname,
        instances: 1,
        autorestart: true,
        watch: false,
        max_memory_restart: '1G',
        env: {
          NODE_ENV: 'production',
          PORT: 5001,
          HOST: '0.0.0.0',
          FRONTEND_URL: 'http://72.60.48.23:4173',
          MONGODB_URI: 'mongodb://maeroAdmin:Prueba2025--@localhost:27017/maeroDB?authSource=admin'
        },
      },
      {
        name: 'maero-frontend',
        script: 'npm',
        args: 'run preview -- --host',
        cwd: __dirname,
        instances: 1,
        autorestart: true,
        watch: false,
      },
    ],
  };