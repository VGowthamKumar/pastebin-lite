import { notFound } from "next/navigation";

type PasteResponse = {
  content: string;
  remaining_views: number | null;
  expires_at: string | null;
};

export default async function Page(
  context: { params: Promise<{ id: string }> }
) {
  // ✅ params MUST be awaited in Next.js 16
  const { id } = await context.params;

  const res = await fetch(
    `http://localhost:3000/api/pastes/${id}`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui" }}>
      <h2>Paste unavailable</h2>
      <p>
        The paste may not be available yet, or it may have expired or reached
        its maximum number of views.
      </p>
    </main>
  );
}


  const data: PasteResponse = await res.json();

  return (
    <main style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>Paste</h1>

      <pre
        style={{
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          background: "#f5f5f5",
          padding: "1rem",
          borderRadius: "6px",
        }}
      >
        {data.content}
      </pre>

      <div style={{ marginTop: "1rem", color: "#555" }}>
        {data.remaining_views !== null && (
          <p>Remaining views: {data.remaining_views}</p>
        )}

        {data.expires_at && (
          <p>
            Expires at:{" "}
            {new Date(data.expires_at).toLocaleString()}
          </p>
        )}
      </div>
    </main>
  );
}
