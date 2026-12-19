import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { Icon } from "@/components/icons";

export default function Home() {
  return (
    <main id="contenido">
      <section className="hero wrap">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="tiny-star">✳</span> REGALAR NOS ACERCA
          </span>
          <h1>
            El regalo perfecto empieza con un{" "}
            <span className="pink-mark">sorteo.</span>
            <span className="title-star">✳</span>
          </h1>
          <p>
            Juntá a tu gente, dejá que el azar haga lo suyo y prepará una
            sorpresa con mucho cariño.
          </p>
          <div className="button-row">
            <Link className="button dark" href="/crear">
              Crear mi grupo <Icon name="arrow" />
            </Link>
            <Link className="text-link" href="/unirse">
              Tengo una invitación <span>↗</span>
            </Link>
          </div>
          <div className="hero-footnote">
            <span className="mini-avatars">
              <Avatar avatarKey="pera-gatito" size={34} />
              <Avatar avatarKey="limon-perrito" size={34} />
              <Avatar avatarKey="ciruela-gatito" size={34} />
            </span>
            <span>Gratis. Sin cuentas. Para cualquier ocasión.</span>
          </div>
        </div>
        <div
          className="hero-art"
          aria-label="Gatitos y perritos disfrazados de frutas, listos para intercambiar regalos"
          role="img"
        >
          <div className="art-grid" />
          <span className="art-caption">LA MEJOR PARTE ES LA SORPRESA</span>
          <div className="sticker sticker-strawberry">
            <Avatar avatarKey="frutilla-gatito" size={255} priority />
          </div>
          <div className="sticker sticker-peach">
            <Avatar avatarKey="durazno-perrito" size={245} priority />
          </div>
          <div className="sticker sticker-lemon">
            <Avatar avatarKey="limon-perrito" size={200} priority />
          </div>
          <span className="art-star star-one">✳</span>
          <span className="art-star star-two">✧</span>
          <span className="art-heart">
            <Icon name="heart" size={31} />
          </span>
          <span className="art-tag tag-one">¿quién te tocará?</span>
          <span className="art-tag tag-two">
            un secreto muy lindo <Icon name="lock" size={14} />
          </span>
          <span className="art-circle">
            de mí
            <br />
            <Icon name="heart" size={19} />
            <br />
            para vos
          </span>
        </div>
      </section>
      <div className="joy-strip">
        <div>
          <Icon name="star" /> Un poquito de misterio <span>·</span> Un montón
          de cariño <Icon name="star" /> Un regalo pensado para vos{" "}
          <span>·</span> Un poquito de misterio <Icon name="star" />
        </div>
      </div>
      <section className="how-section wrap" id="como-funciona">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ASÍ DE FÁCIL</span>
            <h2>
              Tres pasos.
              <br />
              <span className="muted">Muchas sonrisas.</span>
            </h2>
          </div>
          <p>
            Para el cumple, la oficina, las fiestas
            <br className="desktop-only" /> o porque sí. Cualquier excusa es
            buena.
          </p>
        </div>
        <div className="steps">
          <article className="step">
            <span className="step-number">01</span>
            <span className="step-icon lime">
              <Icon name="plus" size={29} />
            </span>
            <h3>Armá tu grupo</h3>
            <p>
              Poné un nombre, elegí tu avatar y definí los detalles del
              intercambio.
            </p>
            <Link href="/crear" className="text-link">
              Que empiece la idea <Icon name="arrow" size={18} />
            </Link>
          </article>
          <article className="step">
            <span className="step-number">02</span>
            <span className="step-icon pink">
              <Icon name="heart" size={29} />
            </span>
            <h3>Sumá a tu gente</h3>
            <p>
              Compartí la invitación. Cada persona se une y arma su lista de
              deseos.
            </p>
            <span className="step-note">Con quienes más quieras.</span>
          </article>
          <article className="step">
            <span className="step-number">03</span>
            <span className="step-icon lavender">
              <Icon name="gift" size={29} />
            </span>
            <h3>Revelá la sorpresa</h3>
            <p>
              Hagan el sorteo y descubrí a quién regalarle. Solo vos vas a
              saberlo.
            </p>
            <span className="step-note">El secreto queda entre ustedes.</span>
          </article>
        </div>
      </section>
      <section className="wish-banner wrap">
        <div className="wish-art">
          <Avatar avatarKey="arandano-gatito" size={190} />
          <span className="little-star">✳</span>
        </div>
        <div>
          <span className="eyebrow">MENOS ADIVINAR, MÁS ACERTAR</span>
          <h2>
            Una pista para
            <br />
            el regalo perfecto.
          </h2>
          <p>
            Guardá ideas, enlaces y esos pequeños antojos en tu lista de deseos.
            Tu amigo invisible te lo va a agradecer.
          </p>
        </div>
        <Icon name="heart" size={70} />
      </section>
      <section className="last-call wrap">
        <span className="eyebrow">LA PRÓXIMA SORPRESA LA ARMÁS VOS</span>
        <h2>
          ¿Y si regalamos
          <br />
          un poco de alegría<span className="berry-text">?</span>
        </h2>
        <Link className="button dark" href="/crear">
          Crear un grupo gratis <Icon name="arrow" />
        </Link>
        <span className="call-star">✳</span>
      </section>
    </main>
  );
}
