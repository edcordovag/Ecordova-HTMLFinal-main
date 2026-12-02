
const express = require('express');

const mysql = require("mysql2");
const app = express();

app.use("/css", express.static(__dirname + "/css"));
app.use("/img", express.static(__dirname + "/img"));
app.use("/js", express.static(__dirname + "/js"));
app.use("/galeria", express.static(__dirname + "/galeria"));

app.set("view engine", "ejs");
app.set("views", __dirname + "/views");

app.use(express.json());
app.use(express.urlencoded({extended:false}));



let conexion = mysql.createConnection({
    host: process.env.MYSQLHOST,
    port: process.env.MYSQLPORT,
    database: process.env.MYSQLDATABASE,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD
});







app.get('/', function(req, res) {
    res.sendFile(__dirname + '/index.html');
});

app.get('/:archivo.html', function(req, res) {
    res.sendFile(req.params.archivo + '.html', {
        root: __dirname
    });
});


app.get('/usuarios', function(req, res) {
    let consulta = "SELECT * FROM usuarios";

    conexion.query(consulta, function(error, resultados) {
        if (error) {
            console.error(error);
            res.status(500).send("Error al consultar la base de datos");
        } else {
            res.render("usuarios", {
                usuarios: resultados,
                usuarioEditar: null
            });
        }
    });
});





app.get('/editar/:dni', function(req, res) {
    const dni = req.params.dni;

    let consulta = "SELECT * FROM usuarios WHERE dni = ?";

    conexion.query(consulta, [dni], function(error, resultado) {
        if (error) {
            console.error(error);
            return res.status(500).send("Error al buscar usuario");
        }

        if (resultado.length === 0) {
            return res.status(404).send("Usuario no encontrado");
        }

        conexion.query("SELECT * FROM usuarios", function(error, resultados) {
            if (error) {
                console.error(error);
                return res.status(500).send("Error al consultar usuarios");
            }

            res.render("usuarios", {
                usuarios: resultados,
                usuarioEditar: resultado[0]
            });
        });
    });
});






app.post('/validar', function(req, res) {
    const { nombres, direction, correo, comentarios } = req.body;

    let registrar = "INSERT INTO informacion (nombres, celular, correo, mensaje) VALUES (?, ?, ?, ?)";

    conexion.query(registrar, [nombres, direction, correo, comentarios], function(error) {
        if (error) {
            console.error(error);
            return res.status(500).send("Error al guardar la información");
        }

        res.send(`
            <script>
                alert("Datos enviados correctamente");
                window.location.href="/";
            </script>
        `);
    });
});






app.post("/registrar", function(req, res) {
    const { dni, nombres, correo, celular } = req.body;

    const sql = `
        INSERT INTO usuarios (dni, nombres, correo, celular)
        VALUES (?, ?, ?, ?)
    `;

    conexion.query(sql, [dni, nombres, correo, celular], function(error) {
        if (error) {
            console.error(error);
            return res.status(500).send("Error al registrar usuario");
        }

        res.redirect("/usuarios");
    });
});




app.post("/actualizar", function(req, res) {
    const { dniActual, dni, nombres, correo, celular } = req.body;

    const sql = `
        UPDATE usuarios
        SET dni = ?, nombres = ?, correo = ?, celular = ?
        WHERE dni = ?
    `;

    conexion.query(sql, [dni, nombres, correo, celular, dniActual], function(error) {
        if (error) {
            console.error(error);
            return res.status(500).send("Error al actualizar usuario");
        }

        res.redirect("/usuarios");
    });
});





app.post("/eliminar/:dni", function(req, res) {
    const dni = req.params.dni;

    const sql = "DELETE FROM usuarios WHERE dni = ?";

    conexion.query(sql, [dni], function(error) {
        if (error) {
            console.error(error);
            return res.status(500).send("Error al eliminar usuario");
        }

        res.redirect("/usuarios");
    });
});




app.post("/login", function(req, res) {
    const { usuario, password } = req.body;

    let consulta = "SELECT * FROM academia WHERE usuario = ? AND password = ?";

    conexion.query(consulta, [usuario, password], function(error, resultados) {
        if (error) {
            console.error(error);
            return res.status(500).send("Error al validar usuario");
        }

        if (resultados.length === 1) {
            res.redirect("/index.html");
        } else {
            res.send(`
                <script>
                    alert("Usuario o contraseña incorrectos");
                    window.location.href = "/login.html";
                </script>
            `);
        }
    });
});



app.listen(process.env.PORT || 3000, function() {
    console.log("Servidor creado en localhost");
});
