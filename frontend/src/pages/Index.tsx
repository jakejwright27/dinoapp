import { useEffect, useState } from "react";
import CamperCard from "@/components/CamperCard";

interface Camper {
  id: number;
  name: string;
  username: string;
  emoji: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const Index = () => {
  const [campers, setCampers] = useState<Camper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadCampers = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_BASE_URL}/api/users`);
        if (!response.ok) {
          throw new Error(`Failed to load users (${response.status})`);
        }

        const data: Camper[] = await response.json();
        setCampers(data);
      } catch (loadError) {
        const message = loadError instanceof Error ? loadError.message : "Failed to load users";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    loadCampers();
  }, []);

  const updateUsername = async (id: number, newUsername: string) => {
    const response = await fetch(`${API_BASE_URL}/api/users/${id}/username`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username: newUsername }),
    });

    const payload = await response.json();

    if (!response.ok || !payload?.user) {
      throw new Error(payload?.error || `Failed to update username (${response.status})`);
    }

    setCampers((prev) => prev.map((c) => (c.id === id ? payload.user : c)));
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="py-10 text-center">
        <p className="text-4xl mb-2">🦕</p>
        <h1 className="font-display text-4xl font-bold text-foreground">
          Dino Discovery Camp
        </h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Summer 2026 · Enrolled Campers
        </p>
      </header>

      <main className="mx-auto max-w-xl px-4 pb-16 space-y-4">
        {loading && <p className="text-muted-foreground">Loading campers...</p>}
        {error && <p className="text-destructive">{error}</p>}
        {campers.map((c) => (
          <CamperCard
            key={c.id}
            name={c.name}
            username={c.username}
            emoji={c.emoji}
            onSave={(newUsername) => updateUsername(c.id, newUsername)}
          />
        ))}
      </main>
    </div>
  );
};

export default Index;
