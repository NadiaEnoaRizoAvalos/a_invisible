import { Suspense } from "react";
import { JoinForm } from "./join-form";
import { Loading } from "@/components/ui";
export const metadata = { title: "Unirme a un grupo" };
export default function JoinPage() {
  return (
    <main id="contenido" className="wrap form-page">
      <Suspense fallback={<Loading />}>
        <JoinForm />
      </Suspense>
    </main>
  );
}
