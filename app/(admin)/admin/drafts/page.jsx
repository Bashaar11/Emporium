"use client";
import SignInRequired from "@/components/SigninRequired";
import SellerOnly from "@/components/SellerOnly";
import { AppContext } from "@/store/AppContext";
import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import AdminSidebar from "@/components/AdminSidebar";
import styles from "./page.module.css";
import Loader from "@/components/Loader";
import { useQuery } from "@tanstack/react-query";
import { getDrafts, uploadProductFromDrafts } from "./drafts.actions";
import { deleteDraft } from "./drafts.actions";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function AdminDraftsPage() {
  useEffect(() => {
    document.title = "Drafts | Emporium Seller";
  }, []);

  const {
    userData,
    isUserLoading,
    isUserError,
    userToken,
    setUserToken,
    setProductDefaultFormData,
  } = useContext(AppContext);

  const router = useRouter();

  const [isUploadPending, setIsUploadPending] = useState();

  const searchRef = useRef();

  const [activeTab, setActiveTab] = useState("all");

  const handleGetDrafts = async () => {
    const drafts = await getDrafts();
    setFilteredData(drafts);
    return drafts;
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ["drafts", userToken],
    queryFn: handleGetDrafts,
  });

  const [filteredData, setFilteredData] = useState(data);

  useEffect(() => {
    if (activeTab == "all") {
      setFilteredData(data);
    }
    if (activeTab == "ready") {
      setFilteredData(data.filter((item) => item.missing.length == 0));
    }
    if (activeTab == "incomplete") {
      setFilteredData(data.filter((item) => item.missing.length != 0));
    }
  }, [activeTab]);

  const handleFilterDraftsBySearch = (e) => {
    e.preventDefault();
    setFilteredData(
      data.filter(
        (item) =>
          item.name.toLowerCase().includes(searchRef.current.value) ||
          item.description.toLowerCase().includes(searchRef.current.value),
      ),
    );
  };

  const handleSortDraftsByAttributes = (e) => {
    const value = e.target.value;
    setFilteredData((prev) => {
      const sorted = [...prev];

      if (value === "name") {
        return sorted.sort((a, b) =>
          (a.name || "").localeCompare(b.name || "", undefined, {
            sensitivity: "base",
          }),
        );
      }

      if (value === "created") {
        return sorted.sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
        );
      }

      if (value === "edited") {
        return sorted.sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt).getTime() -
            new Date(a.updatedAt || a.createdAt).getTime(),
        );
      }

      return prev;
    });
  };

  const handleEditRedirect = async (draft) => {
    const { name, description, price, stock, category, sizes, colors } = draft;
    await setProductDefaultFormData({
      name: name,
      description: description,
      price: price,
      stock: stock,
      category: category,
      sizes: sizes,
      colors: colors,
    });
    router.push("/admin/products/add");
  };

  async function handleDeleteDraft(id) {
    try {
      toast.promise(deleteDraft(id), {
        loading: "Deleting draft...",
        success: () => {
          setUserToken((prev) => !prev);
          return "Draft deleted.";
        },
        error: "Failed to delete draft.",
      });
    } catch (err) {}
  }

  async function handleUploadProduct(formData) {
    setIsUploadPending(true);
    try {
      toast.promise(uploadProductFromDrafts(formData), {
        loading: "Uploading product...",
        success: () => {
          setUserToken((prev) => !prev);
          return "Product uploaded.";
        },
        error: (error) => {
          return "Failed to upload product.";
        },
      });
    } catch (err) {
    } finally {
      setIsUploadPending(false);
    }
  }

  const dateFormatter = Intl.DateTimeFormat(["en-US"], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  if (isLoading || isUserLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;
  if (userData.role == "buyer") return <SellerOnly />;

  return (
    <div className={styles.shell}>
      <AdminSidebar active="Drafts" />

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <h1>Drafts</h1>
            <p>
              Products saved as drafts — not visible to customers until you
              publish them.
            </p>
          </div>
          <Link href="/admin/products/add" className="btnPrimary">
            New product
          </Link>
        </header>

        <nav className={styles.filterTabs}>
          <span
            onClick={() => {
              setActiveTab("all");
            }}
            className={activeTab == "all" ? styles.tabActive : ""}
          >
            All drafts <em>{data.length}</em>
          </span>
          <span
            onClick={() => {
              setActiveTab("ready");
            }}
            className={activeTab == "ready" ? styles.tabActive : ""}
          >
            Ready to publish{" "}
            <em>{data.filter((item) => item.missing.length == 0).length}</em>
          </span>
          <span
            onClick={() => {
              setActiveTab("incomplete");
            }}
            className={activeTab == "incomplete" ? styles.tabActive : ""}
          >
            Incomplete{" "}
            <em>{data.filter((item) => item.missing.length != 0).length}</em>
          </span>
        </nav>

        <div className={styles.toolbar}>
          <form
            onSubmit={(e) => handleFilterDraftsBySearch(e)}
            className={styles.searchField}
          >
            <button type="submit" className={styles.searchIcon}>
              <SearchIcon />
            </button>
            <input
              onChange={(e) => handleFilterDraftsBySearch(e)}
              required
              ref={searchRef}
              type="text"
              placeholder="Search drafts"
            />
          </form>
          <div className={styles.sortBox}>
            <label htmlFor="sort">Sort by</label>
            <select
              onChange={(e) => handleSortDraftsByAttributes(e)}
              id="sort"
              defaultValue="name"
            >
              <option value="name">Name A–Z</option>
              <option value="edited">Last edited</option>
              <option value="created">Date created</option>
            </select>
          </div>
        </div>

        <div className={styles.list}>
          {filteredData?.map((d, i) => (
            <div className={styles.row} key={i}>
              {/* Positioned 4:5 thumbnail container required for next/image fill */}
              <div className={`media ${styles.thumb}`}>
                <Image
                  src={d.image != "" ? d.image : "/placeholder.jpg"}
                  alt={d.name || "Draft product"}
                  fill
                  sizes="64px"
                />
              </div>

              <div className={styles.info}>
                <div className={styles.infoTop}>
                  <h3>{d.name || "Untitled"}</h3>
                  <span
                    className={`badge ${d.missing.length == 0 ? "badgeSuccess" : "badgePending"}`}
                  >
                    {d.missing.length == 0 ? "Ready to publish" : "Incomplete"}
                  </span>
                </div>
                <span className={styles.meta}>
                  {d.category || "No category selected"}
                  {d.price && ` · $${d.price}`} · Edited:{" "}
                  {dateFormatter.format(new Date(d.updatedAt))}
                </span>
                {d.missing.length > 0 && (
                  <span className={styles.missing}>
                    Missing: {d.missing.join(", ")}
                  </span>
                )}
              </div>

              <div className={styles.actions}>
                <button
                  onClick={() => handleEditRedirect(d)}
                  className="btnOutline btnSm button"
                >
                  Edit
                </button>
                {d.missing.length == 0 && (
                  <button
                    onClick={() => handleUploadProduct(d)}
                    disabled={isUploadPending}
                    type="button"
                    className="btnPrimary btnSm"
                  >
                    Publish
                  </button>
                )}
                <button
                  onClick={() => handleDeleteDraft(d._id)}
                  type="button"
                  className={styles.deleteLink}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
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