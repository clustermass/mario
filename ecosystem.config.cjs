module.exports = {
  apps: [{
    name: 'marat-tours',
    cwd: __dirname,
    // start.sh prepares the local Node.js runtime and then execs the server.
    script: './start.sh',
    interpreter: '/bin/bash',
    exec_mode: 'fork',
    instances: 1,
    autorestart: true,
    restart_delay: 3000,
    kill_timeout: 5000,
    env: {
      NODE_ENV: 'production',
      HOST: '127.0.0.1',
      PORT: process.env.PORT || '3000',
    },
  }],
}
