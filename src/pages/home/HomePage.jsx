import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import axios from "axios";
import { Header } from "../../components/HeaderSection";
import "./HomePage.css";
import { ProductsGrid } from "./ProductsGrid";
export function HomePage({ cart, loadCart }) {
  const [products, setProducts] = useState([]);
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search");

  useEffect(() => {
    const fetchHomeData = async () => {
      const urlPath = search
        ? `/api/products?search=${search}`
        : "/api/products";
      const response = await axios.get(urlPath);
      setProducts(response.data);
    };

    fetchHomeData();
  }, [search]);
  return (
    <>
      <title>Ecommerce project</title>

      <Header cart={cart} />

      <div className="home-page">
        <ProductsGrid products={products} loadCart={loadCart} />
      </div>
    </>
  );
}
