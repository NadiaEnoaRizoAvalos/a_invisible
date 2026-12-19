import { CreateForm } from "./create-form";
export const metadata = { title: "Crear un grupo" };
export default function CreatePage() {
  return (
    <main id="contenido" className="wrap form-page">
      <CreateForm />
    </main>
  );
}
