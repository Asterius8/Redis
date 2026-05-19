const redis = require('redis');
const mysql = require('mysql2/promise');

//Configuracion de Inicalizacion
const redisConfig = {
    password :'CqyOar13RwrW5QKMMlmzZKmJoLKbHPMT',
    socket :{
        host: 'business-pets-pen-49578.db.redis.io',
        port: 15858

    }
}

const mysqlConfig = {
    host: 'localhost',
    user: 'root',
    password: 'oscar08',
    database: 'taller_redis'
};

async function obtenerProductos() {
    //Coneciones a Clientes
    const redisClient = redis.createClient(redisConfig);
    let mysqlConnection;

    try {
        await redisClient.connect();
        console.log('Conectado a Redis');

        mysqlConnection = await mysql.createConnection(mysqlConfig);
        console.log('Conectado a MySQL');

    }catch (error) {
        console.error('Error en conexiones:', error.message);
    }

    //Consulta Redis
    const cacheKey = 'productos:todos';
    console.time('Tiempo de ejecucion');

    const cachedData = await redisClient.get(cacheKey);

    if (cachedData) {
        console.log('Datos obtenidos de cache', cachedData);
        console.timeEnd('Tiempo de ejecucion');
        await redisClient.disconnect();
        await mysqlConnection.end();
        return;
    }

    //Consulta BD
    console.log('Datos no encontrados en cache, consultando MySQL');
    const [productos] = await mysqlConnection.execute('SELECT * FROM productos');
    console.log('Datos encontrados en MySQL', productos);
    console.timeEnd('Tiempo de ejecucion');

    //Envio de datos a redis
    await redisClient.set(cacheKey, JSON.stringify(productos), {
        EX: 3600
    });

    await redisClient.disconnect();
    await mysqlConnection.end();
    return;

}


obtenerProductos();
