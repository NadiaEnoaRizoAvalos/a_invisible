"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="contenido" className="wrap access-error">
      <h1>Hacemos una pausa.</h1>
      <p>No pudimos cargar esta pantalla. Volvé a intentarlo en un momento.</p>
      <button className="button dark" onClick={reset}>
        Intentar de nuevo
      </button>
    </main>
  );
}
