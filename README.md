# Mini Marketplace API

Backend del Laboratorio 15. Node.js 24, Express, Sequelize y MySQL.

## Ejecutar en local

1. Crea una base MySQL vacía con `CREATE DATABASE railway CHARACTER SET utf8mb4;`.
2. Copia `.env.example` a `.env` y configura los datos de conexión y, para la demostración, las dos cuentas de prueba.
3. Ejecuta `npm ci`, `npm run seed` y `npm run dev`. La API escucha en `http://localhost:3001/api`.

El seed ejecuta el INSERT de `sql/init-1.sql` si el catálogo está vacío, relaciona los productos iniciales con sus categorías y crea las cuentas de prueba configuradas. El registro público siempre asigna el rol CUSTOMER.

| Método | Ruta | Acceso |
| --- | --- | --- |
| GET | `/api/health` | Público |
| POST | `/api/auth/register`, `/api/auth/login` | Público |
| GET | `/api/auth/session` | Sesión activa |
| POST | `/api/auth/logout` | Sesión activa |
| GET | `/api/categories`, `/api/products`, `/api/products/:id` | CUSTOMER y ADMIN |
| POST | `/api/products/:id/purchases` | CUSTOMER y ADMIN |
| POST | `/api/products` | ADMIN |
| PUT, DELETE | `/api/products/:id` | ADMIN |

Envía `Authorization: Bearer <token>` para probar la API directamente. `GET /api/products?category=<id>` filtra por categoría. Una compra guarda la cantidad y el precio del momento del registro.

## Railway y Render

Provisiona MySQL en Railway. Para acceder desde Render, configura el proxy TCP de Railway y usa su host y puerto públicos en `DB_HOST` y `DB_PORT`. Define las credenciales y los usuarios de prueba como variables privadas del servicio de Render. Para TLS con una CA propia, configura `DB_SSL=true` y `DB_SSL_CA` con el certificado de la CA en formato PEM.

Configura `npm ci` como comando de compilación y `npm run seed && npm start` como comando de arranque. Render proporciona `PORT`. Usa el origen HTTPS exacto de Vercel en `CORS_ORIGINS` y comprueba `/api/health`.

