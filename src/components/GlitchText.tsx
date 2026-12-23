interface GlitchTextProps {
  text: string;
  className?: string;
  active?: boolean;
  as?: "span" | "h1" | "h2";
}

export default function GlitchText({
  text,
  className = "",
  active = false,
  as = "span",
}: GlitchTextProps) {
  const Tag = as;
  return (
    <Tag
      data-text={text}
      className={`glitch ${active ? "glitch-active" : ""} ${className}`}
    >
      {text}
    </Tag>
  );
}
