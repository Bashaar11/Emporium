"use client";

import { useContext, useEffect, useState, useRef } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { useQuery } from "@tanstack/react-query";
import { addToCart, addToWishlist, getProducts } from "./shop.actions";
import Loader from "@/components/Loader";
import ProductCard from "@/components/ProductCard";
import { toast } from "sonner";
import { AppContext } from "@/store/AppContext";
import AddToCartModal from "@/components/AddToCartModal";

const filterSizes = ["XS", "S", "M", "L", "XL"];
const filterColors = [
  { color: "Black", hex: "#171410" },
  { color: "Ivory", hex: "#efe9dd" },
  { color: "Gray", hex: "#808080" },
  { color: "Rust", hex: "#9c5a3c" },
  { color: "Navy", hex: "#2b3550" },
];

export default function ShopPage() {
  useEffect(() => {
  document.title = "Shop All Products | Emporium";
}, []);
  const { setUserToken } = useContext(AppContext);
  // only used to slide the filter drawer open/closed on small/medium screens —
  // on large screens the sidebar is always visible and this state has no effect
  const [filtersOpen, setFiltersOpen] = useState(false);

  // stop the page from scrolling behind the drawer while it's open
  useEffect(() => {
    document.body.style.overflow = filtersOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [filtersOpen]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["products"],
    queryFn: getProducts,
    retry: 1,
  });

  const [filteredData, setFilteredData] = useState(data || []);

  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [activeCartProduct, setActiveCartProduct] = useState();

  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [price, setPrice] = useState(500);
  const [sizes, setSizes] = useState([]);
  // const [colors, setColors] = useState([]);

  useEffect(() => {
    if (data) {
      setFilteredData(data);
    }
  }, [data]);

  useEffect(() => {
    if (!data) return;

    let results = [...data];
    // =============== FILTERING
    // categories
    if (categories.length > 0) {
      results = results.filter((item) => categories.includes(item.category));
    }
    // price
    if (price) {
      results = results.filter((item) => item.price <= price);
    }
    // sizes
    if (sizes.length > 0) {
      results = results.filter((item) =>
        item.stock?.some((variant) =>
          variant.sizes?.some(
            (s) => sizes.includes(s.size) && (s.quantity ?? 0) > 0,
          ),
        ),
      );
    }
    // search
    if (search != "") {
      results = results.filter(
        (item) =>
          item.name.toLowerCase().includes(search.toLowerCase()) ||
          item.description.toLowerCase().includes(search.toLowerCase()),
      );
    }

    setFilteredData(results);

    // =============== SORTING

    // // colors
    // if (colors.length != 0) {
    //   setFilteredData((prev) =>
    //     prev.filter((item) =>
    //       colors.some((color) => item.colors.includes(color)),
    //     ),
    //   );
    // } else if (colors.length == 0) {
    //   setFilteredData(data);
    // }
  }, [categories, price, sizes, search]);

  if (isLoading) return <Loader />;

  async function handleAddToCart(cartItem) {
    try {
      toast.promise(addToCart(cartItem), {
        loading: "Adding to cart...",
        success: (data) => {
          setUserToken((prev) => !prev);
          return data || "Added to cart.";
        },
        error: "Failed to add to cart.",
      });
    } catch (err) {}
  }

  async function handleAddToWishlist(productId) {
    try {
      toast.promise(addToWishlist(productId), {
        loading: "Adding to wishlist...",
        success: (data) => {
          setUserToken((prev) => !prev);
          return data || "Added to wishlist.";
        },
        error: "Failed to add to wishlist.",
      });
    } catch (err) {}
  }

  const handleCategoryFilter = (selectedCategory) => {
    if (categories.includes(selectedCategory)) {
      setCategories((prev) => prev.filter((item) => item != selectedCategory));
    } else {
      setCategories((prev) => [...prev, selectedCategory]);
    }
  };

  const handleSizeFilter = (size) => {
    if (sizes.includes(size)) {
      setSizes((prev) => prev.filter((item) => item != size));
    } else {
      setSizes((prev) => [...prev, size]);
    }
  };

  // const handleColorFilter = (color) => {
  //   if (colors.includes(color)) {
  //     setColors((prev) => prev.filter((item) => item != color));
  //   } else {
  //     setColors((prev) => [...prev, color]);
  //   }
  // };

  const handleClearFilters = () => {
    setCategories([]);
    setPrice(500);
    setSizes([]);
    setSearch("");
    // setColors([])
    setFilteredData(data);
  };

  const handleSort = (value) => {
    setFilteredData((prev) => {
      const sorted = [...prev];

      if (value == "popular") {
        return sorted.sort((a, b) => b.popularity - a.popularity);
      }

      if (value == "new") {
        return sorted.sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt).getTime() -
            new Date(a.updatedAt || a.createdAt).getTime(),
        );
      }

      if (value == "nameaz") {
        return sorted.sort((a, b) =>
          (a.name || "").localeCompare(b.name || "", undefined, {
            sensitivity: "base",
          }),
        );
      }

      if (value == "nameza") {
        return sorted.sort((a, b) =>
          (b.name || "").localeCompare(a.name || "", undefined, {
            sensitivity: "base",
          }),
        );
      }

      if (value == "pricelow") {
        return sorted.sort((a, b) => a.price - b.price);
      }

      if (value == "pricehigh") {
        return sorted.sort((a, b) => b.price - a.price);
      }

      return sorted;
    });
  };

  return (
    <>
      <div className="container">
        <AddToCartModal
          onAddToCart={(cartItem) => handleAddToCart(cartItem)}
          product={activeCartProduct}
          isOpen={isCartModalOpen}
          onClose={() => setIsCartModalOpen(false)}
        />

        <div className="breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Shop</span>
        </div>

        <div className={styles.layout}>
          <div
            className={`${styles.backdrop} ${filtersOpen ? styles.backdropVisible : ""}`}
            onClick={() => setFiltersOpen(false)}
          />

          <aside
            id="shop-filters"
            className={`${styles.sidebar} ${filtersOpen ? styles.sidebarOpen : ""}`}
          >
            <div className={styles.sidebarHead}>
              <h3>Filters</h3>
              <button
                type="button"
                className={styles.closeFilters}
                onClick={() => setFiltersOpen(false)}
                aria-label="Close filters"
              >
                ✕
              </button>
            </div>

            <div className={styles.filterGroup}>
              <h4>Category</h4>
              <label className="checkRow">
                <input
                  checked={categories.includes("Menswear")}
                  onChange={() => handleCategoryFilter("Menswear")}
                  type="checkbox"
                />{" "}
                Menswear
              </label>
              <label className="checkRow">
                <input
                  checked={categories.includes("Womenswear")}
                  onChange={() => handleCategoryFilter("Womenswear")}
                  type="checkbox"
                />{" "}
                Womenswear
              </label>
              <label className="checkRow">
                <input
                  checked={categories.includes("Accessories")}
                  onChange={() => handleCategoryFilter("Accessories")}
                  type="checkbox"
                />{" "}
                Accessories
              </label>
              <label className="checkRow">
                <input
                  checked={categories.includes("Footwear")}
                  onChange={() => handleCategoryFilter("Footwear")}
                  type="checkbox"
                />{" "}
                Footwear
              </label>
            </div>

            <div className={styles.filterGroup}>
              <h4>Price range</h4>
              <input
                onChange={(e) => setPrice(e.target.value)}
                type="range"
                min="0"
                max="500"
                value={price}
              />
              <div className={styles.rangeLabels}>
                <span>$0</span>
                <span>${price}</span>
                <span>$500</span>
              </div>
            </div>

            <div className={styles.filterGroup}>
              <h4>Size</h4>
              <div className={styles.swatchRow}>
                {filterSizes.map((s) => (
                  <button
                    onClick={() => handleSizeFilter(s)}
                    type="button"
                    key={s}
                    className={
                      sizes.includes(s)
                        ? `${styles.sizeSwatch} ${styles.selected}`
                        : styles.sizeSwatch
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* <div className={styles.filterGroup}>
              <h4>Color</h4>
              <div className={styles.colorRow}>
                {filterColors.map((c) => (
                  <button
                    onClick={() => handleColorFilter(c)}
                    type="button"
                    key={c.color}
                    className={
                      colors.includes(c)
                        ? `${styles.colorSwatch} ${styles.selected}`
                        : styles.colorSwatch
                    }
                    style={{ background: c.hex }}
                    title={c.color}
                    aria-label={c.color}
                  />
                ))}
              </div>
            </div> */}

            <button
              onClick={() => handleClearFilters()}
              type="button"
              className="btnOutline btnBlock"
            >
              Clear filters
            </button>
          </aside>

          <main className={styles.main}>
            <div className={styles.toolbar}>
              <div className={styles.toolbarLeft}>
                <button
                  type="button"
                  className={styles.filtersToggle}
                  onClick={() => setFiltersOpen(true)}
                  aria-expanded={filtersOpen}
                  aria-controls="shop-filters"
                >
                  <FilterIcon />
                  Filters
                </button>
                {/* <span className={styles.count}>
                  {filteredData.length} products
                </span> */}
              </div>

              <div className={styles.toolbarRight}>
                <div className={styles.searchField}>
                  <SearchIcon />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    type="text"
                    placeholder="Search in shop"
                  />
                </div>
                <div className={styles.sortBox}>
                  <label htmlFor="sort">Sort by</label>
                  <select
                    onChange={(e) => handleSort(e.target.value)}
                    id="sort"
                    className={styles.sort}
                    defaultValue="popular"
                  >
                    <option value="popular">Most popular</option>
                    <option value="new">Latest</option>
                    <option value="nameaz">Name: A-Z</option>
                    <option value="nameza">Name: Z-A</option>
                    <option value="pricelow">Price: low to high</option>
                    <option value="pricehigh">Price: high to low</option>
                  </select>
                </div>
              </div>
            </div>

            <div className={styles.grid}>
              {filteredData?.map((p, i) => (
                <ProductCard
                  key={i}
                  product={p}
                  addToCart={(product) => {
                    setIsCartModalOpen(true);
                    setActiveCartProduct(product);
                  }}
                  addToWishlist={() => handleAddToWishlist(p._id)}
                />
              ))}
            </div>

            {/* <div className={styles.pagination}>
              <button type="button" className={styles.pageArrow}>
                Previous
              </button>
              <button type="button" className={styles.pageNum}>
                1
              </button>
              <button type="button" className={styles.pageNumActive}>
                2
              </button>
              <button type="button" className={styles.pageNum}>
                3
              </button>
              <button type="button" className={styles.pageArrow}>
                Next
              </button>
            </div> */}
          </main>
        </div>
      </div>
    </>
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

function FilterIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <line x1="4" y1="18" x2="20" y2="18" />
      <circle cx="9" cy="6" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="16" cy="12" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="10" cy="18" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
