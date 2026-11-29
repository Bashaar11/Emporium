"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "../login/page.module.css";
import { useContext, useState, useEffect } from "react";
import { registerAction } from "./register.actions";
import { toast } from "sonner";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import { AppContext } from "@/store/AppContext";

export default function RegisterPage() {
  useEffect(() => {
    document.title = "Create Account | Emporium";
  }, []);
  const [isDisabled, setIsDisabled] = useState();
  const [isVisible1, setIsVisible1] = useState(false);
  const [isVisible2, setIsVisible2] = useState(false);

  const { userData } = useContext(AppContext);

  const router = useRouter();

  async function handleSubmit(formData) {
    setIsDisabled(true);
    try {
      toast.promise(registerAction(formData), {
        loading: "Creating account...",
        success: () => {
          router.push("/");
          return "Account created successfully.";
        },
        error: (err) => err?.message || "Failed to create account.",
      });
    } catch (err) {
    } finally {
      setIsDisabled(false);
    }
  }

  // Redirect already-signed-in users away from the registration screen
  if (userData) router.push("/");

  return (
    <div className={styles.wrap}>
      {/* fill requires a positioned parent (.image) with explicit dimensions */}
      <div className={styles.image}>
        <Image
          className={styles.lookbookImage}
          src="/signup.jpg"
          alt="Lookbook Image"
          fill
          sizes="(max-width: 860px) 100vw, 50vw"
        />
      </div>

      <div className={styles.formSide}>
        <div className={styles.formBox}>
          <Link href="/" className={styles.logo}>
            Emporium
          </Link>
          <h1>Create your account</h1>
          <p className={styles.sub}>
            Join to track orders, save favorites and check out faster.
          </p>

          <form className={styles.form} action={handleSubmit}>
            <div className="row2">
              <div className="field">
                <label>
                  First name <span className={styles.inputStar}> *</span>
                </label>
                <input
                  type="text"
                  name="first_name"
                  placeholder="Jane"
                  required
                />
              </div>
              <div className="field">
                <label>Last name</label>
                <input type="text" name="last_name" placeholder="Doe" />
              </div>
            </div>

            <div className="field">
              <label>
                Email address <span className={styles.inputStar}> *</span>
              </label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="field password">
              <label>
                Password <span className={styles.inputStar}> *</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  type={isVisible1 ? "text" : "password"}
                  name="password"
                  placeholder="Pa$$w0rd"
                  required
                />
                {isVisible1 ? (
                  <FaRegEyeSlash
                    className={styles.inputEye}
                    onClick={() => setIsVisible1(!isVisible1)}
                  />
                ) : (
                  <FaRegEye
                    className={styles.inputEye}
                    onClick={() => setIsVisible1(!isVisible1)}
                  />
                )}
              </div>
            </div>
            <div className="field password">
              <label>
                Confirm password <span className={styles.inputStar}> *</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  type={isVisible2 ? "text" : "password"}
                  name="confirm_password"
                  placeholder="Re-enter password"
                  required
                />
                {isVisible2 ? (
                  <FaRegEyeSlash
                    className={styles.inputEye}
                    onClick={() => setIsVisible2(!isVisible2)}
                  />
                ) : (
                  <FaRegEye
                    className={styles.inputEye}
                    onClick={() => setIsVisible2(!isVisible2)}
                  />
                )}
              </div>
            </div>

            <label className="checkRow" style={{ marginBottom: 28 }}>
              <input type="checkbox" required />I agree to the Terms of Service
              and Privacy Policy
            </label>

            <button
              disabled={isDisabled}
              type="submit"
              className="btnPrimary btnBlock submitBtn"
            >
              Create account
            </button>
          </form>

          <p className={styles.footNote}>
            Already have an account?{" "}
            <Link href="/login" className={styles.link}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}