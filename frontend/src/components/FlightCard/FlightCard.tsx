import type { FlightDTO } from "../../types/flight";
import styles from "./FlightCard.module.css";

type FlightCardProps = {
  flight: FlightDTO;
  onBook: (flightId: string) => void;
};

const formatDateTime = (value: string): string => {
  return new Date(value).toLocaleString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function FlightCard({ flight, onBook }: FlightCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>
          {flight.airline} — {flight.flightNumber}
        </h3>
        <p className={styles.price}>
          {flight.price} {flight.currency}
        </p>
      </div>

      <p className={styles.route}>
        {flight.departureCity} ({flight.departureCode}) → {flight.arrivalCity} (
        {flight.arrivalCode})
      </p>

      <div className={styles.meta}>
        <p>
          <span>Departure:</span> {formatDateTime(flight.departureTime)}
        </p>
        <p>
          <span>Arrival:</span> {formatDateTime(flight.arrivalTime)}
        </p>
        <p>
          <span>Duration:</span> {flight.durationMinutes} min
        </p>
      </div>

      <button
        type="button"
        className={styles.bookButton}
        onClick={() => onBook(flight.id)}
      >
        Book
      </button>
    </article>
  );
}

export default FlightCard;
