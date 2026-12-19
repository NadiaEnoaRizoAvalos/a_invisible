import type { CSSProperties } from "react";
export function Icon({
  name,
  size = 22,
  style,
}: {
  name:
    | "arrow"
    | "star"
    | "heart"
    | "gift"
    | "fruit"
    | "copy"
    | "check"
    | "plus"
    | "lock"
    | "close";
  size?: number;
  style?: CSSProperties;
}) {
  const paths = {
    arrow: (
      <>
        <path d="M4 12h15M13 5l7 7-7 7" />
      </>
    ),
    star: (
      <path d="m12 2 2.7 6.2 6.8.7-5.1 4.5 1.5 6.6-5.9-3.5L6.1 20l1.5-6.6L2.5 8.9l6.8-.7Z" />
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    ),
    gift: (
      <>
        <rect x="3" y="8" width="18" height="5" rx="1" />
        <path d="M5 13v8h14v-8M12 8v13M12 8H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z" />
      </>
    ),
    fruit: (
      <>
        <path d="M12 7C4 3 2 10 5 15c2 3 5 6 7 7 2-1 5-4 7-7 3-5 1-12-7-8ZM12 7c-1-4-4-5-6-4 0 3 3 5 6 4Zm0 0c1-4 4-5 6-4 0 3-3 5-6 4ZM12 7V2M8 11v1m8-1v1m-4 2v1m-4 1v1m8-1v1" />
      </>
    ),
    copy: (
      <>
        <rect x="8" y="8" width="12" height="13" rx="2" />
        <path d="M15 8V3H3v13h5" />
      </>
    ),
    check: <path d="m5 12 4 4L20 5" />,
    plus: <path d="M12 4v16M4 12h16" />,
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V6a4 4 0 0 1 8 0v4M12 14v3" />
      </>
    ),
    close: <path d="m5 5 14 14M19 5 5 19" />,
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
    >
      {paths[name]}
    </svg>
  );
}
