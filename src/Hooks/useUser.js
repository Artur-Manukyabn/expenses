import { useSyncExternalStore } from "react";
import { userStore } from "../Helper/userStore.js";

export default function useUser() {
  return useSyncExternalStore(userStore.subscribe, userStore.getUser, () => null);
}
