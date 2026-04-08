const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const basicAuth = require('express-basic-auth');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const app = express();

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://agcetqkghzmkojpefziw.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_KEY || 'sb_publishable__W_SzBU72NPaDNkk5eFl_g_kPupSFzM';

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const myAuth = basicAuth({
    users: { 'comisaria': 'lujan123' },
    challenge: true,
    realm: 'Base de Datos de Detenidos Lujan Primera'
});

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

// Proteger archivos estáticos y API con Contraseña
app.use(myAuth);

// Servir archivos estáticos cuando se corre localmente
// Nota: en Vercel, los estáticos se configuran en vercel.json
app.use(express.static(path.join(__dirname, '..')));

// API Routes
app.get('/api/detainees', async (req, res) => {
    // Select data from supabase
    const { data, error } = await supabase.from('detainees').select('json_data');
    if (error) {
        // En caso de que la tabla 'detainees' aun no exista en Supabase, no arrojamos error fatal
        console.error("Supabase Error:", error.message);
        return res.json([]); 
    }
    const detaineesList = data ? data.map(r => JSON.parse(r.json_data)) : [];
    res.json(detaineesList);
});

app.post('/api/detainees', async (req, res) => {
    const detainee = req.body;
    const jsonStr = JSON.stringify(detainee);
    
    // UPSERT a Supabase
    const { data, error } = await supabase
        .from('detainees')
        .upsert({ id: detainee.id, json_data: jsonStr }, { onConflict: 'id' })
        .select();

    if (error) {
        console.error("Supabase Error:", error.message);
        return res.status(500).json({ error: error.message });
    }
    res.json({ message: 'Guardado correctamente en Supabase', data });
});

app.delete('/api/detainees/:id', async (req, res) => {
    const id = req.params.id;
    const { error } = await supabase.from('detainees').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ message: 'Eliminado de Supabase' });
});

app.post('/api/detainees/import', async (req, res) => {
    const detainees = req.body;
    if (!Array.isArray(detainees)) {
        return res.status(400).json({ error: 'Formato inválido.' });
    }

    // Borramos todo y subimos de nuevo
    await supabase.from('detainees').delete().neq('id', 'zero_fake_id_just_to_delete_all');
    
    const insertData = detainees.map(d => ({
        id: d.id,
        json_data: JSON.stringify(d)
    }));

    const { error } = await supabase.from('detainees').insert(insertData);
    if (error) return res.status(500).json({ error: error.message });
    
    res.json({ message: 'Base de datos importada correctamente a Supabase.' });
});

module.exports = app;
