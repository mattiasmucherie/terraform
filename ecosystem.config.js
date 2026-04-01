module.exports = {
  apps: [
    {
      name: "terraform",
      script: "build/index.js",
      node_args: "--env-file=.env",
      env: {
        NODE_ENV: "production",
      },
      autorestart: true,
      watch: false,
      max_memory_restart: "500M",
    },
  ],
};
