"use client";
import { createContext, useEffect, useState } from "react";
import { getUser } from "./AppContext.actions";
import { useQuery } from "@tanstack/react-query";

export const AppContext = createContext(null);

export const AppContextProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState([
    // {
    //   colorHex: "#171410",
    //   colorName: "Black",
    //   image:
    //     "https://l3f182pei1.ufs.sh/f/WYT3YAUvaRO7AzIWyCcLp6COD5hTr7N0PIoEikv1yYfUuc3W",
    //   name: "Alvin Gilmore",
    //   product: "6abe6b875e182307b1e54fac",
    //   quantity: 1,
    //   seller: "6aad2035777e5db890389f6b",
    //   size: "XS",
    //   totalPrice: 396,
    //   _id: "6abf92bb5e182307b1e55393",
    // },
  ]);
  // const [productDefaultFormData, setProductDefaultFormData] = useState({
  //   name: "",
  //   description: "",
  //   category: "",
  //   colors: [],
  //   sizes: [],
  //   stock: 0,
  //   name: "",
  // });
  const [productDefaultFormData, setProductDefaultFormData] = useState(null);

  const {
    data: userData,
    isLoading: isUserLoading,
    isError: isUserError,
  } = useQuery({
    queryKey: ["user", userToken],
    queryFn: getUser,
  });

  return (
    <AppContext.Provider
      value={{
        setUserToken,
        userToken,
        userData,
        isUserLoading,
        isUserError,
        productDefaultFormData,
        setProductDefaultFormData,
        checkoutItems,
        setCheckoutItems,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
