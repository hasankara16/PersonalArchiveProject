"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="tr">
      <body>
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#0c0e12",
            color: "#e6e1d7",
            fontFamily: "Georgia, serif",
            padding: "24px",
            textAlign: "center",
          }}
        >
          <h2 style={{ fontSize: "28px", marginBottom: "12px" }}>
            Kritik Hata
          </h2>
          <p style={{ fontSize: "14px", opacity: 0.7, marginBottom: "24px" }}>
            Uygulama yüklenirken beklenmedik bir sorun oluştu.
          </p>
          {error.digest && (
            <p
              style={{
                fontFamily: "monospace",
                fontSize: "12px",
                opacity: 0.5,
                marginBottom: "24px",
              }}
            >
              {error.digest}
            </p>
          )}
          <button
            onClick={reset}
            style={{
              padding: "10px 20px",
              backgroundColor: "#dcc497",
              color: "#0c0e12",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "14px",
            }}
          >
            Tekrar Dene
          </button>
        </div>
      </body>
    </html>
  );
}
