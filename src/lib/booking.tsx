import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { ServiceId } from "@/data/content";

export type BookingDraft = { treatment?: string; note?: string };
type Ctx = {
  draft: BookingDraft;
  setDraft: (d: BookingDraft) => void;
  selectedService: ServiceId | null;
  setSelectedService: (id: ServiceId | null) => void;
};

const BookingContext = createContext<Ctx>({
  draft: {},
  setDraft: () => {},
  selectedService: null,
  setSelectedService: () => {},
});

export function BookingProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft>({});
  const [selectedService, setSelectedService] = useState<ServiceId | null>(null);
  const value = useMemo(
    () => ({ draft, setDraft, selectedService, setSelectedService }),
    [draft, selectedService]
  );
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export const useBooking = () => useContext(BookingContext);
