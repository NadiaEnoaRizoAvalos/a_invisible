"use client";
import { InteriorArt } from "@/components/interior-art";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="contenido" className="wrap access-error">
      <InteriorArt kind="recuperar" className="auxiliary-art" />
      <h1>No pudimos cargar la página</h1>
      <p>No pudimos cargar esta pantalla. Volvé a intentarlo en un momento.</p>
      <button className="button dark" onClick={reset}>
        Intentar de nuevo
      </button>
    </main>
  );
}
