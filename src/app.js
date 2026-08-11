const express = require('express');
const routes = require('./router');
const fs = require('fs');
const config = require('./config/config');

const path = require('path');

const {connectRedis} = require('./connection/redis');
const {producer} = require('./connection/kafka');

const port = config.port || 5000;
const app = express();
app.use(express.json());

const uploadsPath = path.join(__dirname, '../uploads');

if (!fs.existsSync(uploadsPath)) {
  fs.mkdirSync(uploadsPath, {
    recursive: true,
  });
}

app.use('/api', routes);

async function startServer() {
  try {
    await connectRedis();

    await producer.connect();

    console.log('Kafka producer connected');

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error(error);
  }
}

startServer();
