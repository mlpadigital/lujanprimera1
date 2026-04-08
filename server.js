// Servidor oficial sincronizado con Supabase
const app = require('./api/index');
const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`====================================================`);
    console.log(`[BASE DE DATOS CLOUD] Sistema Lujan Primera Activo`);
    console.log(`Puerto local: ${PORT}`);
    console.log(`====================================================`);
    console.log(`Toda la informacion se guarda ahora en Supabase (Nube).`);
});
