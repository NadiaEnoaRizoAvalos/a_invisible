"use client";
import { Money } from "./ui";
import Image from "next/image";
import type { Wish } from "./group-context";
export function WishCard({
  wish,
  onEdit,
  onDelete,
}: {
  wish: Wish;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <article className="wish-card">
      <div className="wish-card-icon">
        <Image
          src="/images/hero/regalo-lila.png"
          alt=""
          width={45}
          height={51}
        />
      </div>
      <div className="wish-card-body">
        <div className="wish-card-title">
          <h3>{wish.title}</h3>
          {wish.priority > 0 && (
            <span className="badge pink">
              {wish.priority === 2 ? "Me encantaría" : "Me gusta mucho"}
            </span>
          )}
        </div>
        {wish.notes && <p className="preserve-lines">{wish.notes}</p>}
        {wish.approximatePrice !== null && (
          <p className="wish-price">
            <Money amount={wish.approximatePrice} currency={wish.currency} />
          </p>
        )}
        {wish.url && (
          <a
            href={wish.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link"
          >
            {new URL(wish.url).hostname.replace(/^www\./, "")}{" "}
            <span aria-hidden="true">↗</span>
            <span className="sr-only"> (abre en otra pestaña)</span>
          </a>
        )}
        {onEdit && (
          <div className="wish-actions">
            <button className="text-link" onClick={onEdit}>
              Editar
            </button>
            <button className="text-link berry-text" onClick={onDelete}>
              Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
