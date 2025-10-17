"use client";
import { useRouter } from "next/navigation";
import * as React from "react";

interface VehicleData {
  plate: string;
}
interface Vehicle {
  id: number | string;
  model: number | string;
  data: VehicleData;
  state: number | string;
  time: number | string;
  category: string;
  displayName: string;
  displayRealName: string;
}

export default function ClientVehicles({ vehicles }: { vehicles: Vehicle[] }) {
  const router = useRouter();

  const [confirm, setConfirm] = React.useState<{
    open: boolean;
    id: number | string | null;
  }>({ open: false, id: null });

  const openConfirm = (id: number | string) => setConfirm({ open: true, id });
  const closeConfirm = () => setConfirm({ open: false, id: null });
  const proceed = () => {
    if (confirm.id != null)
      router.push(`/boskierp/garage-global/${confirm.id}`);
  };


  React.useEffect(() => {
    if (!confirm.open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && closeConfirm();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [confirm.open]);

  const canReplace = (cat: string) =>
    cat === "limit" ||
    cat === "limitupdate" ||
    cat === "catalog" ||
    cat === "catalog-global";

  return (
    <section>
      <h2 className="text-xl font-semibold mb-4">Your Vehicles</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {vehicles.length > 0 ? (
          vehicles.map((v) => (
            <div
              key={v.id}
              className="border rounded-lg shadow-md bg-white dark:bg-gray-900 transition hover:shadow-lg"
            >
              <img
                src={`https://boskie.network/img/ss/images/dwb545/${v.model}.webp`}
                alt="Vehicle"
                className="w-full h-48 object-cover rounded-t-lg"
              />
              <div className="p-4 space-y-2">
                <h3 className="text-lg font-semibold">Vehicle ID #{v.id}</h3>
                <p>State: {v.state}</p>
                <p>Model: {v.displayName ?? v.model}</p>
                <p>Plate: {v.data.plate}</p>
                <p>Hash: {v.model}</p>
                <p>Category: {v.category}</p>
                <p>Name: {v.displayRealName}</p>
                <p className="text-gray-500 text-sm">
                  Last seen: {new Date(v.time).toLocaleString()}
                </p>

                {canReplace(v.category) && (
                  <button
                    onClick={() => openConfirm(v.id)}
                    className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-1 rounded transition"
                  >
                    Zamień
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No vehicles found for this character.</p>
        )}
      </div>

      {/* Confirm modal */}
      {confirm.open && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
          onClick={closeConfirm}
          aria-modal="true"
          role="dialog"
        >
          <div
            className="w-full max-w-md rounded-xl bg-white text-gray-900 shadow-2xl ring-1 ring-black/10 dark:bg-gray-900 dark:text-white dark:ring-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 pt-5 pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold">
                  Potwierdź zamianę pojazdu
                </h3>
              </div>
              <ul className="mt-3 space-y-2 text-sm text-gray-700 dark:text-gray-300 list-disc pl-5">
                <li>
                  Jeśli Twój pojazd jest <b>limitowany</b>, po zamianie
                  otrzymasz <b>2 szt.</b> tego samego modelu — możesz je
                  zamienić w ciągu <b>24h</b>.
                </li>
                <li>
                  Niektóre modele są <b>podobne do natywnych GTA V</b>, ale
                  zwykle mają <b>więcej modyfikacji i opcji personalizacji</b>{" "}
                  (tuning, dodatki, warianty).
                </li>
                <li>
                  Po wymianie masz <b>24h</b> na ewentualną ponowną zmianę.
                </li>
              </ul>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 border-t border-black/10 px-5 py-3 dark:border-white/10">
              <button
                onClick={proceed}
                className="px-3 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white"
              >
                Tak
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
