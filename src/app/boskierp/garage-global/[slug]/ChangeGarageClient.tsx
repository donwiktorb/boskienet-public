"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  Check,
  ExternalLink,
  Loader2,
  ThumbsUp,
  AlertCircle,
  Search as SearchIcon,
  Images,
  Hash,
} from "lucide-react";

type CatalogItem = {
  id: number;
  model: string;
  hash: number;
  label: string | null;
  image1: string | null;
  image2: string | null;
  image3: string | null;
  image4: string | null;
  votes?: number | null;
};

type Props = {
  vehicleId: number;
  catalog: CatalogItem[];
};

export default function ChangeVehicleClient({ vehicleId, catalog }: Props) {
  const router = useRouter();

  const [loadingId, setLoadingId] = React.useState<number | null>(null);
  const [voteLoadingId, setVoteLoadingId] = React.useState<number | null>(null);
  const [error, setError] = React.useState<{
    code: number;
    message: string;
  } | null>(null);
  const [search, setSearch] = React.useState("");

  const [activeImg, setActiveImg] = React.useState<Record<number, number>>({});

  const [votes, setVotes] = React.useState<Record<number, number>>(() =>
    Object.fromEntries(catalog.map((c) => [c.id, c.votes ?? 0])),
  );

  const [lightbox, setLightbox] = React.useState<{
    open: boolean;
    src: string;
    alt: string;
  }>({
    open: false,
    src: "",
    alt: "",
  });
  const openLightbox = (src: string, alt: string) =>
    setLightbox({ open: true, src, alt });
  const closeLightbox = () => setLightbox((s) => ({ ...s, open: false }));

  React.useEffect(() => {
    if (!lightbox.open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeLightbox();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox.open]);
  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (c) =>
        (c.label ?? c.model).toLowerCase().includes(q) ||
        String(c.hash).includes(q),
    );
  }, [catalog, search]);

  const handleSelect = async (requestId: number) => {
    setLoadingId(requestId);
    setError(null);

    try {
      const res = await fetch(`/api/change-garage-global/${vehicleId}`, {
        method: "POST",
        body: JSON.stringify({ requestId }),
        headers: { "Content-Type": "application/json" },
      });

      const json = await res.json();
      if (!res.ok || json.error) {
        setError({
          code: res.status,
          message: json.error ?? "Nieznany błąd serwera.",
        });
        setLoadingId(null);
        return;
      }
      router.push("/boskierp/garage");
    } catch {
      setError({ code: 500, message: "Błąd połączenia z serwerem." });
      setLoadingId(null);
    }
  };

  const handleVote = async (id: number) => {
    setVoteLoadingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/garage/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok || json.error) {
        setError({
          code: res.status,
          message: json.error ?? "Nie udało się oddać głosu.",
        });
      } else {
        setVotes((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
      }
    } catch {
      setError({ code: 500, message: "Błąd połączenia z serwerem." });
    } finally {
      setVoteLoadingId(null);
    }
  };

  const getImages = (c: CatalogItem) => [
    `https://boskie.network/img/ss/images/dwb15/${c.hash}-front.webp`,
    `https://boskie.network/img/ss/images/dwb15/${c.hash}-back.webp`,
    `https://boskie.network/img/ss/images/dwb15/${c.hash}-left.webp`,
    `https://boskie.network/img/ss/images/dwb15/${c.hash}-right.webp`,
  ];
  return (
    <main className="min-h-[100dvh] bg-gradient-to-b from-[#0b0f14] via-[#0a1016] to-[#070b10] text-white">
      {/* Header */}
      <section className="px-6 sm:px-10 pt-10 pb-6 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-white/5 ring-1 ring-white/10">
              <Car className="size-6" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                Zmień pojazd <span className="text-white/60">#{vehicleId}</span>
              </h1>
              <p className="text-white/60">
                Wybierz model z katalogu i zatwierdź — albo zagłosuj.
              </p>
            </div>
          </div>

          <div className="relative max-w-xl">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Szukaj po nazwie / modelu / hashu…"
              className="w-full rounded-xl bg-white/5 ring-1 ring-white/10 focus:ring-blue-500/60 outline-none py-2.5 pl-10 pr-3 text-sm placeholder:text-white/40"
            />
          </div>

          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="flex items-start gap-3 rounded-xl border border-red-600/40 bg-red-900/30 p-3"
              >
                <AlertCircle className="size-5 text-red-400 mt-0.5" />
                <div className="text-sm">
                  <div className="font-semibold text-red-300">
                    Kod błędu: {error.code}
                  </div>
                  <div className="text-red-200/90">{error.message}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      <section className="px-6 sm:px-10 pb-16 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white/90">Katalog</h2>
          <span className="text-white/50 text-sm">
            {filtered.length} pozycji
          </span>
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {filtered.map((c, idx) => {
            const imgs = getImages(c);
            const ai = activeImg[c.id] ?? 0;
            const mainImg = imgs[ai];

            return (
              <motion.article
                key={c.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.28, delay: idx * 0.03 }}
                className="group relative overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10 hover:ring-white/20 shadow-[0_6px_30px_-12px_rgba(0,0,0,.6)]"
              >
                {/* Image + thumbs */}
                <div className="aspect-[16/10] overflow-hidden">
                  {mainImg ? (
                    <img
                      src={mainImg}
                      alt={c.label ?? c.model}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                      onClick={() => openLightbox(mainImg, c.label ?? c.model)} // ⬅️ NEW
                    />
                  ) : (
                    <div className="h-full w-full grid place-items-center text-white/30 text-sm">
                      Brak obrazu
                    </div>
                  )}
                </div>
                {imgs.length > 1 && (
                  <div className="px-4 pt-3 flex items-center gap-2 overflow-x-auto">
                    <Images className="size-4 text-white/40 shrink-0" />
                    {imgs.map((src, i) => (
                      <button
                        key={i}
                        onClick={() =>
                          setActiveImg((m) => ({ ...m, [c.id]: i }))
                        }
                        className={`h-12 w-16 rounded-lg overflow-hidden ring-1 transition ${ai === i
                            ? "ring-blue-400"
                            : "ring-white/10 hover:ring-white/20"
                          }`}
                        title={`Zdjęcie ${i + 1}`}
                      >
                        <img
                          src={src}
                          className="h-full w-full object-cover"
                          alt=""
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="p-4 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold leading-tight">
                      {c.label ?? c.model}
                    </h3>
                    <span className="rounded-md bg-white/5 px-2 py-1 text-xs text-white/60 ring-1 ring-white/10">
                      {c.votes} głosów
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-white/60">
                    <Hash className="size-4" />
                    <span>{c.model}</span>
                    <span className="mx-1">•</span>
                    <span>hash {c.hash}</span>
                  </div>

                  <div className="mt-1 flex items-center gap-2">
                    <button
                      onClick={() => handleVote(c.id)}
                      disabled={voteLoadingId === c.id}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-white/8 px-3 py-2 text-sm ring-1 ring-white/10 hover:bg-white/10 disabled:opacity-60"
                    >
                      {voteLoadingId === c.id ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Głosuję…
                        </>
                      ) : (
                        <>
                          <ThumbsUp className="size-4" />
                          Głosuj
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleSelect(c.id)}
                      disabled={loadingId === c.id}
                      className="ml-auto inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 disabled:opacity-60"
                    >
                      {loadingId === c.id ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          Przetwarzanie…
                        </>
                      ) : (
                        <>
                          <Check className="size-4" />
                          Wybierz
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </section>
      <AnimatePresence>
        {lightbox.open && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
            onClick={closeLightbox} // click backdrop to close
          >
            <motion.div
              initial={{ scale: 0.96, y: 8, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 8, opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="relative w-[min(96vw,1600px)] max-w-none"
              onClick={(e) => e.stopPropagation()} // don't close when clicking the image
            >
              <img
                src={lightbox.src}
                alt={lightbox.alt}
                className="w-full max-h-[90vh] object-contain rounded-xl shadow-2xl ring-1 ring-white/10"
              />
              <button
                onClick={closeLightbox}
                className="absolute -top-3 -right-3 rounded-full bg-white/10 hover:bg-white/20 ring-1 ring-white/20 backdrop-blur px-2.5 py-1.5 text-sm"
                aria-label="Zamknij podgląd"
              >
                ✕
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-md bg-black/50 px-2.5 py-1 text-xs text-white/80 ring-1 ring-white/10">
                {lightbox.alt}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
