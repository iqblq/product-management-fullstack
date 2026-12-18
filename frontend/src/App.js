import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DaftarProduk from './component/daftarProduk.jsx';
import TambahProduk from './component/tambahProduk.jsx';
import EditProduk from './component/editProduk.jsx';
import './index.css';

function App() {
  return (
  <div>
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<DaftarProduk/>}/>
      <Route path="/tambah" element={<TambahProduk/>}/>
      <Route path="/edit/:id" element={<EditProduk/>}/>
    </Routes>
    </BrowserRouter>
  </div>
);

}
export default App;
