module.exports = {
  apps: [
    {
      name: "customer-db-app",
      script: "src/server.js",
      instances: 1,
      exec_mode: "fork",
      env_file: ".env",
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
