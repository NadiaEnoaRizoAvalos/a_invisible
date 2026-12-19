import Image from "next/image";
import { avatars } from "@/lib/avatars";
export function Avatar({
  avatarKey,
  size = 80,
  className = "",
  priority = false,
}: {
  avatarKey: string;
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  const avatar = avatars.find((a) => a.key === avatarKey) ?? avatars[0];
  return (
    <Image
      className={`avatar ${className}`}
      src={`/avatars/${avatar.key}.webp`}
      alt={avatar.name}
      width={size}
      height={size}
      priority={priority}
      loading="eager"
    />
  );
}
