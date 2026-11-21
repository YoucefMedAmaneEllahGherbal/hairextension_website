"use client";

export default function ManageCookiesButton() {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent("open-cookie-preferences"));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="text-sm text-cream/70 hover:text-gold transition-colors text-left"
    >
      Gérer les cookies
    </button>
  );
}
