import { useEffect, useRef } from "react";
import { useBlocker } from "react-router-dom";

export function useUnsavedChanges(dirty) {
  const blocker = useBlocker(dirty);
  const handled = useRef(null);
  useEffect(() => {
    if (blocker.state === "unblocked") handled.current = null;
    if (
      blocker.state === "blocked" &&
      handled.current !== blocker.location.key
    ) {
      handled.current = blocker.location.key;
      if (
        window.confirm(
          "Kaydedilmemiş değişiklikler var. Sayfadan ayrılmak istiyor musunuz?",
        )
      )
        blocker.proceed();
      else blocker.reset();
    }
  }, [blocker]);
  useEffect(() => {
    const warn = (event) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    const logout = (event) => {
      if (
        dirty &&
        !window.confirm(
          "Kaydedilmemiş değişiklikler var. Çıkış yapmak istiyor musunuz?",
        )
      )
        event.preventDefault();
    };
    window.addEventListener("before-logout", logout);
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      window.removeEventListener("before-logout", logout);
    };
  }, [dirty]);
}
