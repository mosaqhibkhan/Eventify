const { loadConfig, ConfigError } = require("./config/env");
const { connectDatabase } = require("./config/db");
const { createApp } = require("./app");

async function start() {
  let config;

  try {
    config = loadConfig();
  } catch (error) {
    if (error instanceof ConfigError) {
      console.error(`Configuration error: ${error.message}`);
      process.exit(1);
    }
    throw error;
  }

  try {
    await connectDatabase(config.mongoUri);
  } catch (error) {
    // The driver's message does not include the password, but avoid printing
    // the connection string itself.
    console.error("Could not connect to MongoDB:", error.message);
    process.exit(1);
  }

  createApp(config).listen(config.port, () => {
    console.log(`Server running on port ${config.port}`);
  });
}

start();
