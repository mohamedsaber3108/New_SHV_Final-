import { useQuery } from "@tanstack/react-query";
import { applicationApi } from "@/services/api";

/** True when an axios-style error is a 404 ("nothing there yet"), not a failure. */
const isNotFound = (err: unknown) => (err as { response?: { status?: number } })?.response?.status === 404;

export type MyApplication = Record<string, unknown>;

/** The signed-in user's application. `data === null` means 404 (none yet); any other failure is `isError`. */
export const useMyApplication = () =>
  useQuery({
    queryKey: ["dashboard", "application"],
    retry: false,
    queryFn: async (): Promise<MyApplication | null> => {
      try {
        return ((await applicationApi.getMine()).data.data as MyApplication) ?? null;
      } catch (err) {
        if (isNotFound(err)) return null;
        throw err;
      }
    },
  });
