import { Link } from "react-router-dom";

type ReturnButtonProps = {
  to: string;
  label: string;
};

export default function ReturnButton({ to, label }: ReturnButtonProps) {
  return (
    <section className="arcade-return-row">
      <Link className="arcade-return-button" to={to}>
        {label}
      </Link>
    </section>
  );
}

