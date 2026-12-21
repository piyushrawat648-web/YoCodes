import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearAuthenticatedUser,
  setAuthenticatedUser,
} from "../store/authSlice";

export function useAuth() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const setUser = useCallback(
    (nextUser) => dispatch(setAuthenticatedUser(nextUser)),
    [dispatch],
  );
  const logout = useCallback(() => {
    localStorage.removeItem("cb_token");
    dispatch(clearAuthenticatedUser());
  }, [dispatch]);

  return { user, setUser, logout };
}
