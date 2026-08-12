const {createClient} = require('redis');
const config = require('../config/config');

const redisClient = createClient({
  url: config.redis_url,
});

redisClient.on('error', (err) => {
  console.error('Redis Error:', err);
});

async function connectRedis() {
  console.log('connecting to Redis');

  await redisClient.connect();
  console.log('Redis connected');
}

module.exports = {
  redisClient,
  connectRedis,
};
