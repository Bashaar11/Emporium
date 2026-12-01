"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "./page.module.css";
import { useContext, useState, useEffect } from "react";
import { loginAction } from "./login.actions";
import { toast } from "sonner";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import { AppContext } from "@/store/AppContext";

export default function LoginPage() {
  useEffect(() => {
    document.title = "Sign In | Emporium";
  }, []);

  const [isDisabled, setIsDisabled] = useState();
  const [isVisible, setIsVisible] = useState(false);

  const { userData } = useContext(AppContext);

  const router = useRouter();

  const handleSubmit = async (formData) => {
    setIsDisabled(true);
    try {
      toast.promise(loginAction(formData), {
        loading: "Signing in...",
        success: () => {
          router.push("/");
          return "Signed in successfully.";
        },
        error: (err) => err?.message || "Failed to sign in.",
      });
    } catch (err) {
    } finally {
      setIsDisabled(false);
    }
  };

  // Redirect already-signed-in users away from the login screen
  useEffect(() => {
    if (userData) {
      router.push("/");
    }
  }, [userData, router]);

  return (
    <div className={styles.wrap}>
      {/* fill requires a positioned parent (.image) with explicit dimensions */}
      <div className={styles.image}>
        <Image
          className={styles.lookbookImage}
          src="/login.jpg"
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
          <h1>Welcome back</h1>
          <p className={styles.sub}>Sign in to continue to your account.</p>

          <form className={styles.form} action={handleSubmit}>
            <div className="field">
              <label>Email address</label>
              <input type="email" name="email" placeholder="you@example.com" />
            </div>
            <div className="field password">
              <label>Password</label>
              <div className={styles.inputWrapper}>
                <input
                  type={isVisible ? "text" : "password"}
                  name="password"
                  placeholder="••••••••"
                />
                {isVisible ? (
                  <FaRegEyeSlash
                    className={styles.inputEye}
                    onClick={() => setIsVisible(!isVisible)}
                  />
                ) : (
                  <FaRegEye
                    className={styles.inputEye}
                    onClick={() => setIsVisible(!isVisible)}
                  />
                )}
              </div>
            </div>

            <div className={styles.row}>
              <label className="checkRow">
                <input type="checkbox" name="remember_me" />
                Remember me
              </label>
              {/* <Link href="#" className={styles.link}>
                Forgot password?
              </Link> */}
            </div>

            <button
              disabled={isDisabled}
              type="submit"
              className="btnPrimary btnBlock submitBtn"
            >
              Sign in
            </button>
          </form>

          {/* <div className={styles.divider}>
            <span>or continue with</span>
          </div>

          <div className={styles.socials}>
            <button type="button" className="btnOutline btnBlock">
              Google
            </button>
            <button type="button" className="btnOutline btnBlock">
              Facebook
            </button>
          </div> */}

          <p className={styles.footNote}>
            Don&apos;t have an account?{" "}
            <Link href="/register" className={styles.link}>
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
