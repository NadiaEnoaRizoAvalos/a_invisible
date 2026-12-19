import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";
import styles from "./home.module.css";
import background from "../../public/images/hero/fondo-mantel.webp";
import upperLeft from "../../public/images/hero/rama-superior-izquierda.png";
import upperRight from "../../public/images/hero/rama-superior-derecha.png";
import lowerBranch from "../../public/images/hero/rama-inferior.png";
import rabbit from "../../public/images/hero/conejo-frutilla.png";
import chick from "../../public/images/hero/pollito-limon.png";
import bear from "../../public/images/hero/oso-durazno.png";
import gift from "../../public/images/hero/regalo-lila.png";
import envelope from "../../public/images/hero/sobre-corazon.png";
import ribbon from "../../public/images/hero/cinta-rosa.png";
import strawberries from "../../public/images/hero/frutillas.png";
import cherries from "../../public/images/hero/cerezas.png";
import butterfly from "../../public/images/hero/mariposa.png";
import flowers from "../../public/images/hero/flores.png";
import sparkles from "../../public/images/hero/destellos-dorados.png";

function Layer({
  image,
  className,
  sizes,
}: {
  image: StaticImageData;
  className: string;
  sizes: string;
}) {
  return (
    <Image
      src={image}
      alt=""
      aria-hidden="true"
      className={`${styles.layer} ${className}`}
      sizes={sizes}
      loading="eager"
      draggable={false}
    />
  );
}

export default function Home() {
  return (
    <main id="contenido" className={styles.scene}>
      <Image
        src={background}
        alt=""
        aria-hidden="true"
        fill
        preload
        sizes="100vw"
        className={styles.background}
      />
      <Layer
        image={upperLeft}
        className={styles.upperLeft}
        sizes="(max-width: 700px) 46vw, 32vw"
      />
      <Layer
        image={upperRight}
        className={styles.upperRight}
        sizes="(max-width: 700px) 46vw, 32vw"
      />
      <Layer
        image={butterfly}
        className={styles.butterfly}
        sizes="(max-width: 700px) 10vw, 6vw"
      />
      <Layer
        image={sparkles}
        className={styles.sparkles}
        sizes="(max-width: 700px) 9vw, 5vw"
      />
      <Layer
        image={rabbit}
        className={styles.rabbit}
        sizes="(max-width: 700px) 45vw, 26vw"
      />
      <Layer
        image={bear}
        className={styles.bear}
        sizes="(max-width: 700px) 54vw, 34vw"
      />
      <Layer
        image={ribbon}
        className={styles.ribbon}
        sizes="(max-width: 700px) 35vw, 25vw"
      />
      <Layer
        image={gift}
        className={styles.gift}
        sizes="(max-width: 700px) 16vw, 10vw"
      />
      <Layer
        image={chick}
        className={styles.chick}
        sizes="(max-width: 700px) 28vw, 18vw"
      />
      <Layer
        image={envelope}
        className={styles.envelope}
        sizes="(max-width: 700px) 16vw, 11vw"
      />
      <Layer
        image={lowerBranch}
        className={styles.lowerLeft}
        sizes="(max-width: 700px) 28vw, 20vw"
      />
      <Layer
        image={lowerBranch}
        className={styles.lowerRight}
        sizes="(max-width: 700px) 28vw, 20vw"
      />
      <Layer
        image={strawberries}
        className={styles.strawberries}
        sizes="(max-width: 700px) 14vw, 9vw"
      />
      <Layer
        image={flowers}
        className={styles.flowers}
        sizes="(max-width: 700px) 14vw, 9vw"
      />

      <section className={styles.content} aria-label="Amigo invisible">
        <div className={styles.titleBlock}>
          <h1 className={styles.title} aria-label="Amigo invisible">
            <span>Amigo</span>
            <span>invisible</span>
          </h1>
          <Layer
            image={cherries}
            className={styles.cherries}
            sizes="(max-width: 700px) 16vw, 9vw"
          />
        </div>
        <div className={styles.underline} aria-hidden="true" />
        <div className={styles.actions}>
          <Link href="/crear" className={styles.createButton}>
            Crear grupo <Icon name="arrow" size={23} />
          </Link>
          <Link href="/unirse" className={styles.invitation}>
            <svg
              aria-hidden="true"
              width="19"
              height="16"
              viewBox="0 0 24 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <rect x="1" y="1" width="22" height="16" rx="1" />
              <path d="m2 2 10 8L22 2" />
            </svg>
            <span>Tengo una invitación</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
