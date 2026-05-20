const express = require('express');
const oracledb = require('oracledb');
const bodyParser = require('body-parser');
const path = require('path');
const config = require('./db');

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(express.static(path.join(__dirname, '../public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/login.html'));
});

/*
===========================================================
ANTES ESTABA ASÍ:
===========================================================
app.post('/login', async (req, res) => {
PROBLEMA:
Tu login.html utiliza:
fetch('/api/login')
Entonces el frontend buscaba:
/api/login
pero el servidor tenía:
/login
Por eso NO coincidían las rutas.
===========================================================
*/
/*
===========================================================
CORRECTO:
===========================================================
*/

app.post('/api/login', async (req, res) => {

  const { usuario, clave } = req.body;

  let connection;

  try {

    connection = await oracledb.getConnection(config);

    const result = await connection.execute(
      
      `SELECT * FROM usuarios WHERE nombre = :usuario AND passw = :clave`,
      [usuario, clave]
    );

    /*
    ===========================================================
    ANTES ESTABA ASÍ:
    ===========================================================
    await connection.close();
    if (result.rows.length > 0) {
      res.send("Login exitoso. Bienvenido " + usuario);
    } else {
      res.status(401).send("Usuario o contraseña incorrectos");
    }
    PROBLEMA:
    Tu login.html usa:
    const datosRecibidos = await respuestaDelServidor.json();
    Entonces el frontend esperaba JSON,
    pero el servidor enviaba TEXTO PLANO.
    Eso generaba error al interpretar la respuesta.
    ===========================================================
    */
    /*
    ===========================================================
    CORRECTO:
    ===========================================================
    */

    if (result.rows.length > 0) {

      res.json({
        success: true,
        usuario: usuario
      });

    } else {

      res.status(401).json({
        success: false,
        message: "Usuario o contraseña incorrectos"
      });

    }

  } catch (err) {

    console.error(err);
    /*
    ===========================================================
    ANTES:
    ===========================================================
    res.status(500).send("Error en el servidor");
    PROBLEMA:
    Nuevamente enviaba TEXTO,
    pero el frontend esperaba JSON.
    ===========================================================
    */
    /*
    ===========================================================
    CORRECTO:
    ===========================================================
    */

    res.status(500).json({
      success: false,
      message: "Error en el servidor"
    });

  } finally {
    /*
    ===========================================================
    NUEVO:
    ===========================================================
    finally asegura que Oracle cierre la conexión
    aunque ocurra un error.
    Esto evita fugas de conexiones.
    ===========================================================
    */
    if (connection) {
      await connection.close();
    }

  }
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});

app.listen(3000, () => {
  console.log("Servidor corriendo en http://localhost:3000");
});