import { useEffect, useState } from 'react';
import { getProducts } from '../../api/products';
import ProductImage from '../../components/common/ProductImage';
import { Package } from 'lucide-react';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts({ limit: 100 })
      .then((res) => setProducts(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-stone-800 mb-6">Products</h1>
      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-stone-100 animate-pulse" />)}</div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <Package size={40} className="mx-auto mb-3 opacity-30" />
          <p>No products found</p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 divide-y divide-stone-100">
          {products.map((product) => (
            <div key={product.id} className="flex items-center gap-4 p-4">
              <div className="w-16 h-16 flex-shrink-0 bg-stone-50 overflow-hidden">
                <ProductImage src={product.primary_image} alt={product.name} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-stone-800 truncate">{product.name}</p>
                <p className="text-xs text-stone-500 mt-1">{product.business_name} · {product.category_name}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-semibold text-sm text-stone-800">₹{product.price}</p>
                <p className="text-xs text-stone-400 mt-1">{product.stock_quantity} in stock</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
