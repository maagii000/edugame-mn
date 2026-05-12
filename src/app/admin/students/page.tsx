"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Search, ShieldCheck, Trash2, Users, X, Loader2, User } from "lucide-react";

interface SearchResultUser {
  id: string;
  name: string;
  level: number;
  xp: number;
  avatar: string;
  role: string;
}

// Demo static list of students when API is offline
const fallbackStudents: SearchResultUser[] = [
  { id: "4829107", name: "Тэмүүлэн", level: 12, xp: 12450, avatar: "Т", role: "student" },
  { id: "1957304", name: "Анар", level: 11, xp: 11200, avatar: "А", role: "student" },
  { id: "7302841", name: "Номин", level: 10, xp: 9500, avatar: "Н", role: "student" },
  { id: "6102938", name: "Бат", level: 14, xp: 18200, avatar: "Б", role: "student" },
  { id: "8475612", name: "Сараа", level: 9, xp: 7800, avatar: "С", role: "student" },
  { id: "3290184", name: "Дөлгөөн", level: 13, xp: 15100, avatar: "Д", role: "student" },
];

export default function AdminStudentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResultUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      setShowDropdown(false);
      return;
    }

    setIsSearching(true);
    setHasSearched(true);

    try {
      const res = await fetch(`/api/friends/search?q=${encodeURIComponent(query.trim())}`);
      if (res.ok) {
        const data = await res.json();
        const users = Array.isArray(data.users) ? data.users : [];
        setSearchResults(users);
        setShowDropdown(users.length > 0 || query.trim().length > 0);
      } else {
        // API error: use offline fallback filter
        const filtered = fallbackStudents.filter(
          (s) =>
            s.id.includes(query.trim()) ||
            s.name.toLowerCase().includes(query.trim().toLowerCase())
        );
        setSearchResults(filtered);
        setShowDropdown(true);
      }
    } catch {
      // Network error: use offline fallback filter
      const filtered = fallbackStudents.filter(
        (s) =>
          s.id.includes(query.trim()) ||
          s.name.toLowerCase().includes(query.trim().toLowerCase())
      );
      setSearchResults(filtered);
      setShowDropdown(true);
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      performSearch(searchQuery);
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [searchQuery, performSearch]);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setHasSearched(false);
    setShowDropdown(false);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const displayUsers = searchQuery.trim() ? searchResults : fallbackStudents;
  const isSearchMode = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-background text-foreground pb-20">
      <header className="p-4 border-b border-card-border/60 bg-white/85 backdrop-blur sticky top-0 z-20 flex items-center gap-4">
        <Link href="/admin" className="p-2 bg-card border border-card-border rounded-xl hover:bg-card-border transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Сурагчид</h1>
          <p className="text-sm text-foreground/60">ID хайлт, анги бүлэг, түүх болон эрхийн хяналт</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 mt-4 space-y-4">
        {/* Search Input */}
        <div ref={searchRef} className="ui-card p-4 flex items-center gap-3 relative">
          <Search className="w-5 h-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            className="w-full bg-transparent outline-none text-sm"
            placeholder="7 оронтой ID эсвэл нэрээр хайх"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              if (hasSearched && searchResults.length > 0) {
                setShowDropdown(true);
              }
            }}
          />
          {isSearching && (
            <Loader2 className="w-4 h-4 text-foreground/40 animate-spin shrink-0" />
          )}
          {searchQuery && !isSearching && (
            <button
              onClick={handleClearSearch}
              className="p-1 hover:bg-card-border/50 rounded-lg transition-colors shrink-0"
            >
              <X className="w-4 h-4 text-foreground/50" />
            </button>
          )}

          {/* Search dropdown */}
          {showDropdown && searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-card-border rounded-xl shadow-xl z-30 max-h-80 overflow-y-auto">
              {isSearching ? (
                <div className="p-6 text-center text-foreground/50 text-sm flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Хайж байна...
                </div>
              ) : searchResults.length > 0 ? (
                <div className="divide-y divide-card-border/50">
                  {searchResults.map((user) => (
                    <Link
                      key={user.id}
                      href={`/profile/${user.id}`}
                      className="flex items-center gap-3 p-3 hover:bg-card-border/30 transition-colors"
                      onClick={() => {
                        setShowDropdown(false);
                        setSearchQuery("");
                      }}
                    >
                      <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm shrink-0">
                        {user.avatar}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm truncate">{user.name}</div>
                        <div className="text-[11px] text-foreground/50 flex items-center gap-2">
                          <span>ID {user.id}</span>
                          <span>LVL {user.level}</span>
                          <span>{user.xp} XP</span>
                          {user.role !== "student" && (
                            <span className="px-1.5 py-0.5 rounded bg-accent/10 text-accent text-[10px] font-bold">{user.role}</span>
                          )}
                        </div>
                      </div>
                      <User className="w-4 h-4 text-foreground/30 shrink-0" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-foreground/50 text-sm">
                  <Search className="w-8 h-8 mx-auto mb-2 text-foreground/20" />
                  Илэрц олдсонгүй
                </div>
              )}
            </div>
          )}
        </div>

        {/* Search result count */}
        {isSearchMode && hasSearched && !isSearching && (
          <div className="text-xs text-foreground/50 flex items-center gap-2 px-1">
            <Search className="w-3 h-3" />
            &ldquo;{searchQuery}&rdquo; хайлтын илэрц: <strong>{displayUsers.length}</strong>
          </div>
        )}

        {/* Students List */}
        <div className="bg-card border border-card-border rounded-2xl overflow-hidden">
          {displayUsers.length > 0 ? (
            displayUsers.map((student) => (
              <Link
                key={student.id}
                href={`/profile/${student.id}`}
                className="grid grid-cols-5 gap-3 p-4 border-b border-card-border/70 last:border-b-0 items-center hover:bg-card-border/20 transition-colors"
              >
                <div className="col-span-2 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                    {student.avatar}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold truncate">{student.name}</div>
                    <div className="text-xs text-foreground/55">ID {student.id}</div>
                  </div>
                </div>
                <div className="font-semibold text-sm">LVL {student.level}</div>
                <div className="text-sm text-foreground/65">{student.xp} XP</div>
                <div className="flex items-center justify-end gap-2">
                  <span className="hidden sm:inline text-[11px] text-foreground/50 font-semibold px-2 py-0.5 bg-card-border/30 rounded-full">
                    {student.role === "teacher" || student.role === "supervisor" ? "Багш" :
                     student.role === "admin" ? "Админ" : "Сурагч"}
                  </span>
                  <button className="p-2 border border-card-border rounded-lg text-accent hover:bg-accent/10 transition-colors" aria-label="Эрх шалгах">
                    <ShieldCheck className="w-4 h-4" />
                  </button>
                  <button className="p-2 border border-error/30 rounded-lg text-error hover:bg-error/10 transition-colors" aria-label="Устгах">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Link>
            ))
          ) : (
            <div className="p-10 text-center text-foreground/50">
              <Users className="w-10 h-10 mx-auto mb-3 text-foreground/20" />
              <p className="font-medium">Сурагч олдсонгүй</p>
              <p className="text-sm text-foreground/40 mt-1">Өөр ID эсвэл нэрээр хайж үзнэ үү.</p>
            </div>
          )}
        </div>

        <p className="text-sm text-foreground/60 flex gap-2">
          <Users className="w-4 h-4 shrink-0 mt-0.5" />
          Устгах болон өөрчлөх үйлдэл production дээр багш/хянагчийн role-based policy-оор хамгаалагдах ёстой.
        </p>
      </main>
    </div>
  );
}
