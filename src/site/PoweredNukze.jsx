import "./PoweredNukze.css";

// Assinatura padrão da Nukze no rodapé dos sites (demos e clientes).
// "nukze." com o degradê oficial correndo nas letras e o ponto fixo em verde-água.
export default function PoweredNukze({ className = "" }) {
  return (
    <a
      className={`pnk ${className}`}
      href="https://nukze.com.br"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Site feito pela Nukze"
    >
      <span>powered by</span>
      <b>
        nukze<i>.</i>
      </b>
    </a>
  );
}
