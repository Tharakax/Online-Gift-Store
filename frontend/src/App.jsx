import { Routes, Route } from 'react-router-dom';
import Store from './pages/Store';
import ProductDetails from './pages/ProductDetails';

function App() {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      {/* Topbar will go here globally or inside pages, let's put it globally if it applies everywhere */}

      <main className="flex-grow">
        <Routes>
          <Route path="/" element={<Store />} />
          <Route path="/product/:id" element={<ProductDetails />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
