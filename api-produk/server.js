const express = require('express');
const cors = require('cors');
const produkRoutes = require('./routes/produkRoutes');

const app = express();
app.use(cors());
app.use(express.json());

//routes utama
app.use('/api/products', produkRoutes);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
