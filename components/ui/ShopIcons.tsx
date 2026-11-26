import type { ReactElement, SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement>;
export type IconComponent = (props: IconProps) => ReactElement;

const base: IconProps = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
};

function Icon({ children, ...props }: IconProps) {
  return (
    <svg {...base} {...props}>
      {children}
    </svg>
  );
}

/* ── Catalogue / hair-specific ───────────────────────────────── */

/** Clip-in — hairdressing scissors */
export function ScissorsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="6" cy="6" r="2.4" />
      <circle cx="6" cy="18" r="2.4" />
      <path d="M8.1 7.6 20 18.5M20 5.5 8.1 16.4" />
    </Icon>
  );
}

/** Tape-in — hair weft strips */
export function HairWeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6.5 4.5h10.7a3 3 0 0 1 0 6H6.5a3 3 0 0 1 0-6Z" />
      <path d="M8.5 13.5h9a2.5 2.5 0 0 1 0 5h-9" />
      <path d="M6.5 7.5h.01" />
    </Icon>
  );
}

/** Micro-ring — ring with a set stone */
export function MicroRingIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9.4 9.5 12 4.2l2.6 5.3" />
      <path d="M9.4 9.5h5.2" />
      <circle cx="12" cy="15" r="5.4" />
    </Icon>
  );
}

/** Keratin care — nourishing drop with a sheen */
export function KeratinIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3.2c3 3.9 5.6 6.6 5.6 10a5.6 5.6 0 1 1-11.2 0c0-3.4 2.6-6.1 5.6-10Z" />
      <path d="M9.7 14a2.4 2.4 0 0 0 2.3 2.4" />
    </Icon>
  );
}

/** Wigs — crown */
export function CrownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3.2 7.4l4.3 3.2L12 4.5l4.5 6.1 4.3-3.2-1.9 11.1H5.1L3.2 7.4Z" />
      <path d="M5.1 18.5h13.8" />
    </Icon>
  );
}

/** Default — flowing hair strands */
export function HairStrandIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 3.5c-2.6 4-1 6.9 1 9.2 2.1 2.4 2.6 5.2.6 7.8" />
      <path d="M14.1 3.5c-2.6 4-1 6.9 1 9.2 2.1 2.4 2.6 5.2.6 7.8" />
      <path d="M6 7.8h2.6" />
    </Icon>
  );
}

/* ── Reassurance / commerce ──────────────────────────────────── */

/** Secure payment */
export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.6" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
      <path d="M12 14.4v2.2" />
    </Icon>
  );
}

/** Shipping */
export function TruckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 7.5h11v9H3z" />
      <path d="M14 11h3.4L21 14.2v2.3h-7" />
      <circle cx="7" cy="18.3" r="1.7" />
      <circle cx="17.4" cy="18.3" r="1.7" />
    </Icon>
  );
}

/** Parcel */
export function PackageIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M21 8.4 12 4 3 8.4v7.2L12 20l9-4.4V8.4Z" />
      <path d="M3 8.4 12 13l9-4.6" />
      <path d="M12 13v7" />
    </Icon>
  );
}

/** Returns */
export function ReturnIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 9h10.6a5.4 5.4 0 0 1 0 10.8H7.4" />
      <path d="M8 5 4 9l4 4" />
    </Icon>
  );
}

/** Satisfaction guarantee */
export function ShieldCheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 21s7-3.5 7-9V5.6L12 3 5 5.6V12c0 5.5 7 9 7 9Z" />
      <path d="m9 11.6 2.1 2.1L15.2 9.6" />
    </Icon>
  );
}

/** Shopping bag */
export function BagIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5.6 8h12.8l1 12H4.6l1-12Z" />
      <path d="M9 8V6.6a3 3 0 0 1 6 0V8" />
    </Icon>
  );
}

/** Payment card */
export function CardIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="2.6" />
      <path d="M3 10h18" />
      <path d="M6.4 14.4h3.2" />
    </Icon>
  );
}

/** Search */
export function SearchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="6.4" />
      <path d="m15.8 15.8 4.2 4.2" />
    </Icon>
  );
}

/** Warning */
export function AlertIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4 3.2 20h17.6L12 4Z" />
      <path d="M12 10v4.2" />
      <path d="M12 17.2h.01" />
    </Icon>
  );
}

/** Confirmation */
export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5 12.4 4.6 4.6L19 7.2" />
    </Icon>
  );
}

/** Reveal a secret value (password visibility) */
export function EyeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.6 12S6 6.4 12 6.4 21.4 12 21.4 12 18 17.6 12 17.6 2.6 12 2.6 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </Icon>
  );
}

/** Hide a secret value (password visibility) */
export function EyeOffIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 4.6 20 19.4" />
      <path d="M9.6 6.9A9.7 9.7 0 0 1 12 6.4c6 0 9.4 5.6 9.4 5.6a17 17 0 0 1-2.7 3.2" />
      <path d="M6.3 8.3A17.5 17.5 0 0 0 2.6 12S6 17.6 12 17.6a10 10 0 0 0 3.5-.6" />
      <path d="M10.2 10.4a2.8 2.8 0 0 0 3.6 3.9" />
    </Icon>
  );
}

/** Ornamental four-point sparkle (brand accent) */
export function SparkleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 3l1.7 5.6L19.2 10l-5.5 1.5L12 17l-1.7-5.5L4.8 10l5.5-1.4L12 3Z" />
    </Icon>
  );
}
