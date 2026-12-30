import { useEffect, useRef } from "react";

// Owner approved 2026-12-30 (Tidy Part 4B): when only one book is open to the user it is
// chosen for them, and the last branch they used is chosen again. Nothing else changes:
// the same book and branch lists, rights and server checks apply.
const KEY = "accounting-last-branch";

export function useBookChoice(o: {
  books: { id: number }[];
  catalogBooks: { id: number; branchId: number }[];
  bookId: number | undefined;
  setBookId: (id: number) => void;
  branchId: number | "all";
  setBranchId: (id: number) => void;
  activeBranchId: number | "all";
}) {
  const restored = useRef(false);
  useEffect(() => {
    if (o.bookId === undefined && o.books.length === 1) o.setBookId(o.books[0]!.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o.bookId, o.books.length]);
  useEffect(() => {
    if (restored.current || o.bookId === undefined || o.activeBranchId !== "all" || o.catalogBooks.length === 0) return;
    restored.current = true;
    if (o.branchId !== "all") return;
    let saved = 0;
    try { saved = Number(localStorage.getItem(KEY)); } catch { /* storage may be blocked */ }
    if (saved && o.catalogBooks.some(b => b.id === o.bookId && b.branchId === saved)) o.setBranchId(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o.bookId, o.catalogBooks.length]);
  useEffect(() => {
    if (typeof o.branchId === "number" && o.activeBranchId === "all") {
      try { localStorage.setItem(KEY, String(o.branchId)); } catch { /* storage may be blocked */ }
    }
  }, [o.branchId, o.activeBranchId]);
}
