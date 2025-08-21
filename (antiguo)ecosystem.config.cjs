module.exports = {
  apps: [
    {
      name: 'maero-backend',
      cwd: './server',
      script: 'server.js',
      instances: 1,
      mode: 'fork',
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'production',
        PORT: 5001,
        HOST: '0.0.0.0',
        FRONTEND_URL: 'http://72.60.48.23:5173',
        MONGO_URI: 'mongodb://localhost:27017/maeroDB',
        MONGODB_URI: 'mongodb://localhost:27017/maeroDB'
      },
      error_file: './logs/backend-error.log',
      out_file: './logs/backend-out.log',
      log_file: './logs/backend-combined.log',
      time: true
    },
    {
      name: 'maero-frontend',
      cwd: './',
      script: 'npm',
      args: 'run dev',
      instances: 1,
      mode: 'fork',
      autorestart: true,
      watch: false,
      env: {
        NODE_ENV: 'production',
        VITE_API_URL: 'http://72.60.48.23:5001/api',
        VITE_WEBSOCKET_URL: 'ws://72.60.48.23:5001'
      },
      error_file: './logs/frontend-error.log',
      out_file: './logs/frontend-out.log',
      log_file: './logs/frontend-combined.log',
      time: true
    }
  ]
};
