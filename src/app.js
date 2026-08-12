const express = require('express');
const routes = require('./router');
const config = require('./config/config');

const {connectRedis} = require('./connection/redis');
const {producer} = require('./connection/kafka');
const {connectConsumer} = require('./consumer/video.consumer');

const port = config.port || 5000;
const app = express();
app.use(express.json());

app.use('/api', routes);

async function startServer() {
  try {
    await connectRedis();

    await producer.connect();
    await connectConsumer();
    console.log('Kafka connected');

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error(error);
  }
}

startServer();
