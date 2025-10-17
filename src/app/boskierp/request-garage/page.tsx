"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useRouter } from "next/navigation";

export default function RequestCarPage() {
  const [link, setLink] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<"limit" | "catalog">("limit");
  const [response, setResponse] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const handleSubmit = async () => {
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch("/api/request-garage", {
        method: "POST",
        body: JSON.stringify({ link, message, type }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (data.success) {
        setResponse({
          type: "success",
          text: "Twoje zgłoszenie zostało wysłane.",
        });
        setLink("");
        setMessage("");

        router.push("/boskierp/list");
        return;
      } else {
        setResponse({
          type: "error",
          text: data.error || "Coś poszło nie tak.",
        });
      }
    } catch (e) {
      setResponse({ type: "error", text: JSON.stringify(e) });
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white px-4">
      <h1 className="text-4xl font-bold mb-8">Zgłoś Auto</h1>

      <div className="w-full max-w-md space-y-6 bg-gray-800 p-8 rounded-xl shadow-lg">
        <Select
          value={type}
          onValueChange={(val) => setType(val as "limit" | "catalog")}
        >
          <SelectTrigger className="w-full bg-gray-700 border-gray-600 text-white">
            <SelectValue placeholder="Wybierz typ zgłoszenia" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-700 text-white">
            <SelectItem value="limit">Limitka</SelectItem>
            <SelectItem value="catalog">Katalog</SelectItem>
          </SelectContent>
        </Select>

        <Input
          placeholder="https://www.gta5-mods.com/..."
          value={link}
          onChange={(e) => setLink(e.target.value)}
        />

        <Textarea
          placeholder="Opcjonalna wiadomość (max 100 znaków)"
          value={message}
          maxLength={100}
          onChange={(e) => setMessage(e.target.value)}
          className="resize-none"
        />
        <Button
          className="bg-blue-600 hover:bg-blue-700"
          onClick={() => {
            setShowModal(true);
          }}
        >
          {loading ? "Wysyłanie..." : "Potwierdź i wyślij"}
        </Button>
        {response && (
          <p
            className={`text-center text-sm ${
              response.type === "error" ? "text-red-400" : "text-green-400"
            }`}
          >
            {response.text}
          </p>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/70 z-50">
          <div className="bg-gray-800 p-6 rounded-xl w-full max-w-md text-center space-y-4">
            <h2 className="text-2xl font-bold">Zanim wyślesz</h2>
            <ul className="text-left list-disc list-inside text-gray-300 text-sm space-y-1">
              <li className="text-emerald-500">
                AUTA MUSZĄ BYĆ GTA FRIENDLY – NIE MOGĄ TO BYĆ MERCEDESY ETC.
              </li>
              <li>
                Auto musi pochodzić ze sprawdzonego źródła (np. gta5-mods.com).
              </li>
              <li>Unikaj pojazdów o bardzo dużej wadze plików.</li>
              <li>Zgłoszenie nie gwarantuje dodania auta.</li>
              <li>Nie spamuj – wysyłaj tylko poważne zgłoszenia.</li>
            </ul>

            <div className="flex justify-center gap-4 pt-4">
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                onClick={handleSubmit}
                disabled={loading}
              >
                Potwierdź i wyślij
              </Button>
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Anuluj
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
