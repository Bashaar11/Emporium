"use client";
import SignInRequired from "@/components/SigninRequired";
import SellerOnly from "@/components/SellerOnly";
import { AppContext } from "@/store/AppContext";
import Link from "next/link";
import styles from "./page.module.css";
import { useContext, useEffect, useRef, useState } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import Loader from "@/components/Loader";
import DeleteModal from "@/components/DeleteModal";
import EditProductModal from "@/components/EditProductModal";
import { getProducts } from "./products.actions";
import { useQuery } from "@tanstack/react-query";

const statusBadge = {
  active: "badgeSuccess",
  sold: "badgeCancel",
  draft: "badgeNeutral",
};

export default function AdminProductsPage() {
  useEffect(() => {
  document.title = "Products | Emporium Seller";
}, []);

  const { userData, isUserLoading, isUserError, userToken } =
    useContext(AppContext);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const {
    data: products,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["products", userToken],
    queryFn: getProducts,
  });

  // FILTERING
  const [filteredData, setFilteredData] = useState(products);
  const searchRef = useRef();

  const handleFilterProductsBySearch = (e) => {
    setFilteredData(
      products.filter(
        (item) =>
          item.name.toLowerCase().includes(searchRef.current.value) ||
          item.description.toLowerCase().includes(searchRef.current.value),
      ),
      console.log("ok:",searchRef.current.value)
    );
  };


  const handleFilterProducts = (e) => {
    const selectedCategory = e.target.value
    if (selectedCategory == "all") {
      setFilteredData(products);
    } else {
      setFilteredData(
        products.filter((item) => item.category.toLowerCase() == selectedCategory),
      );
    }
  };

  useEffect(() => {
    if (!products) return;
    setFilteredData(products)
  }, [products]);

  if (isUserLoading || isLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;
  if (userData?.role == "buyer") return <SellerOnly />;

  // Safely fallback to sample product data structure matching schema if userData.products isn't populated yet
  // const products = userData?.products || [
  //   {
  //     _id: "prod_1",
  //     name: "Structured Wool Overcoat",
  //     description: "Heavyweight winter coat crafted with pure wool.",
  //     category: "Menswear",
  //     price: 248,
  //     totalStock: 24,
  //     status: "active",
  //     image: "https://picsum.photos/seed/em-coat/120/150",
  //   },
  //   {
  //     _id: "prod_2",
  //     name: "Silk Slip Dress",
  //     description: "Elegant silk evening garment.",
  //     category: "Womenswear",
  //     price: 168,
  //     totalStock: 15,
  //     status: "active",
  //     image: "https://picsum.photos/seed/em-dress/120/150",
  //   },
  // ];

  return (
    <div className={styles.shell}>
      <AdminSidebar active="products" />

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <h1>Products</h1>
            <p className={styles.subtext}>
              Manage catalog inventory and variants.
            </p>
          </div>
          <Link href="/admin/products/add" className="btnPrimary">
            Add product
          </Link>
        </header>

        <div className={styles.toolbar}>
          <div className={styles.searchField}>
            <SearchIcon />
            <input
              onChange={(e) => handleFilterProductsBySearch(e)}
              ref={searchRef}
              type="text"
              placeholder="Search products..."
            />
          </div>
          <select onChange={(e) => handleFilterProducts(e)} defaultValue="all" className={styles.filterSelect}>
            <option value="all">All categories</option>
            <option value="menswear">Menswear</option>
            <option value="womenswear">Womenswear</option>
            <option value="accessories">Accessories</option>
            <option value="footwear">Footwear</option>
          </select>
        </div>

        {/* Desktop Table View */}
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th></th>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData?.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div className={`media ${styles.thumb}`}>
                      <img src={p.image} alt={p.name} />
                    </div>
                  </td>
                  <td>
                    <span className={styles.productName}>{p.name}</span>
                  </td>
                  <td>
                    <span className={styles.categoryBadge}>{p.category}</span>
                  </td>
                  <td className={styles.priceText}>${p.price}</td>
                  <td>{p.totalStock}</td>
                  <td>
                    <span
                      className={`badge ${statusBadge[p.status] || "badgeNeutral"}`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Link href={`/admin/products/${p._id}`}>View</Link>
                      <button
                        type="button"
                        className={styles.editLink}
                        onClick={() => {
                          setSelectedProduct(p);
                          setEditModalOpen(true);
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className={styles.deleteLink}
                        onClick={() => {
                          setSelectedProduct(p);
                          setDeleteModalOpen(true);
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Responsive Card List View (Guarantees zero horizontal scroll) */}
        <div className={styles.mobileCardList}>
          {filteredData?.map((p) => (
            <div key={p._id} className={styles.productCard}>
              <div className={styles.cardHeader}>
                <div className={styles.productCell}>
                  <img src={p.image} alt={p.name} className={styles.thumb} />
                  <div>
                    <h4 className={styles.productName}>{p.name}</h4>
                    <span className={styles.categoryBadge}>{p.category}</span>
                  </div>
                </div>
                <span className={styles.priceText}>${p.price}</span>
              </div>

              <div className={styles.cardBody}>
                <div>
                  <span className={styles.cardLabel}>Stock</span>
                  <p className={styles.cardValue}>{p.totalStock} units</p>
                </div>
                <div>
                  <span className={styles.cardLabel}>Status</span>
                  <span
                    className={`badge ${statusBadge[p.status] || "badgeNeutral"}`}
                  >
                    {p.status}
                  </span>
                </div>
              </div>

              <div className={styles.cardFooter}>
                <Link
                  href={`/admin/products/${p._id}`}
                  className={styles.viewLink}
                >
                  Details &rarr;
                </Link>
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.editLink}
                    onClick={() => {
                      setSelectedProduct(p);
                      setEditModalOpen(true);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className={styles.deleteLink}
                    onClick={() => {
                      setSelectedProduct(p);
                      setDeleteModalOpen(true);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modals */}
        <DeleteModal
          isOpen={deleteModalOpen}
          productName={selectedProduct?.name}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={() => {
            // handle backend deletion logic here
            setDeleteModalOpen(false);
          }}
        />

        <EditProductModal
          isOpen={editModalOpen}
          product={selectedProduct}
          onClose={() => setEditModalOpen(false)}
        />
      </main>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.6" y2="16.6" />
    </svg>
  );
}
